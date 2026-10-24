package com.personalfinance.api.service;

import com.personalfinance.api.dto.analytics.*;
import com.personalfinance.api.model.TransactionType;
import org.bson.Document;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class AnalyticsService {

  private final MongoTemplate mongoTemplate;

  public AnalyticsService(MongoTemplate mongoTemplate) {
    this.mongoTemplate = mongoTemplate;
  }

  public MonthlyAnalyticsResponse monthly(String userId, String month) {
    ZoneId zone = ZoneId.of("Asia/Kolkata");
    LocalDate startDate = LocalDate.parse(month + "-01");
    Instant start = startDate.atStartOfDay(zone).toInstant();
    Instant endExclusive = startDate.plusMonths(1).atStartOfDay(zone).toInstant();

    double income = sumForType(userId, TransactionType.INCOME, start, endExclusive);
    double expense = sumForType(userId, TransactionType.EXPENSE, start, endExclusive);

    List<CategorySpendItem> categories = topCategories(userId, start, endExclusive, 6);

    MonthlyAnalyticsResponse resp = new MonthlyAnalyticsResponse();
    resp.month = month;
    resp.totalIncome = income;
    resp.totalExpense = expense;
    resp.net = income - expense;
    resp.categories = categories;
    return resp;
  }

  public SummaryAnalyticsResponse summary(String userId, Instant startDate, Instant endDate) {
    Instant endExclusive = endDate;
    if (endExclusive == null) endExclusive = Instant.now();
    if (startDate == null) startDate = endExclusive.minus(30, ChronoUnit.DAYS);

    double income = sumForType(userId, TransactionType.INCOME, startDate, endExclusive);
    double expense = sumForType(userId, TransactionType.EXPENSE, startDate, endExclusive);

    SummaryAnalyticsResponse resp = new SummaryAnalyticsResponse();
    resp.totalIncome = income;
    resp.totalExpense = expense;
    resp.net = income - expense;
    resp.topCategory = topSingleCategory(userId, startDate, endExclusive);

    // Savings rate from SAVINGS transactions in range
    double savings = sumForType(userId, TransactionType.SAVINGS, startDate, endExclusive);
    resp.savingsTotal = savings;
    resp.savingsRatePercent = income > 0 ? (savings / income) * 100.0 : 0.0;
    return resp;
  }

  private double sumForType(String userId, TransactionType type, Instant start, Instant endExclusive) {
    Criteria criteria = Criteria.where("userId").is(userId)
        .and("type").is(type)
        .and("date").gte(start).lt(endExclusive);

    MatchOperation match = Aggregation.match(criteria);
    GroupOperation group = Aggregation.group().sum("amount").as("sum");
    Aggregation agg = Aggregation.newAggregation(match, group);
    Document d = mongoTemplate.aggregate(agg, "transactions", Document.class).getUniqueMappedResult();
    if (d == null || d.get("sum") == null) return 0.0;
    Object sumVal = d.get("sum");
    return sumVal instanceof Number ? ((Number) sumVal).doubleValue() : 0.0;
  }

  private List<CategorySpendItem> topCategories(String userId, Instant start, Instant endExclusive, int limit) {
    Criteria criteria = Criteria.where("userId").is(userId)
        .and("type").is(TransactionType.EXPENSE)
        .and("date").gte(start).lt(endExclusive);

    MatchOperation match = Aggregation.match(criteria);
    GroupOperation group = Aggregation.group("category").sum("amount").as("expenseAmount");
    SortOperation sort = Aggregation.sort(Sort.Direction.DESC, "expenseAmount");
    LimitOperation lim = Aggregation.limit(limit);

    Aggregation agg = Aggregation.newAggregation(match, group, sort, lim);
    List<Document> results = mongoTemplate.aggregate(agg, "transactions", Document.class).getMappedResults();

    List<CategorySpendItem> out = new ArrayList<>();
    for (Document d : results) {
      String category = d.getString("_id");
      Number amt = (Number) d.get("expenseAmount");
      out.add(new CategorySpendItem(category, amt != null ? amt.doubleValue() : 0.0));
    }
    return out;
  }

  private CategorySpendItem topSingleCategory(String userId, Instant start, Instant endExclusive) {
    List<CategorySpendItem> cats = topCategories(userId, start, endExclusive, 1);
    if (cats.isEmpty()) return null;
    return cats.get(0);
  }
}

