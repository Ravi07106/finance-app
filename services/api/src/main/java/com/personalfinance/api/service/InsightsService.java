package com.personalfinance.api.service;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

@Service
public class InsightsService {

  private final MongoTemplate mongoTemplate;

  public InsightsService(MongoTemplate mongoTemplate) {
    this.mongoTemplate = mongoTemplate;
  }

  public List<String> generateInsights(String userId, Instant startDate, Instant endDateExclusive) {
    Instant prevStart = startDate.minus(30, ChronoUnit.DAYS);
    Instant prevEnd = startDate;

    double incomeLast = sumForType(userId, "INCOME", startDate, endDateExclusive);
    double expenseLast = sumForType(userId, "EXPENSE", startDate, endDateExclusive);
    double savingsLast = sumForType(userId, "SAVINGS", startDate, endDateExclusive);

    Map<String, Double> expenseByCategoryLast = expenseByCategory(userId, startDate, endDateExclusive);
    Map<String, Double> expenseByCategoryPrev = expenseByCategory(userId, prevStart, prevEnd);

    String topCategory = expenseByCategoryLast.entrySet().stream()
        .max(Comparator.comparingDouble(Map.Entry::getValue))
        .map(Map.Entry::getKey)
        .orElse(null);

    String biggestIncreaseCategory = null;
    double biggestDelta = 0.0;
    for (var entry : expenseByCategoryLast.entrySet()) {
      String cat = entry.getKey();
      double last = entry.getValue();
      double prev = expenseByCategoryPrev.getOrDefault(cat, 0.0);
      double delta = last - prev;
      if (delta > biggestDelta) {
        biggestDelta = delta;
        biggestIncreaseCategory = cat;
      }
    }

    double savingsRate = incomeLast > 0 ? (savingsLast / incomeLast) * 100.0 : 0.0;

    List<String> suggestions = new ArrayList<>();
    if (topCategory != null) {
      suggestions.add("Your highest spending category in the selected period is `" + topCategory + "`. Consider setting a small cap for next month.");
    }
    if (biggestIncreaseCategory != null && biggestDelta > 0.0) {
      suggestions.add("Spending on `" + biggestIncreaseCategory + "` increased by about " + Math.round(biggestDelta) + " compared to the previous period. Check upcoming purchases in that area.");
    }
    suggestions.add("Your savings rate is about " + String.format(Locale.US, "%.1f", savingsRate) + "%. To reach goals faster, try increasing savings by a fixed weekly amount.");

    return suggestions;
  }

  private double sumForType(String userId, String type, Instant start, Instant endExclusive) {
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

  private Map<String, Double> expenseByCategory(String userId, Instant start, Instant endExclusive) {
    Criteria criteria = Criteria.where("userId").is(userId)
        .and("type").is("EXPENSE")
        .and("date").gte(start).lt(endExclusive);

    MatchOperation match = Aggregation.match(criteria);
    GroupOperation group = Aggregation.group("category").sum("amount").as("expenseAmount");
    SortOperation sort = Aggregation.sort(Sort.Direction.DESC, "expenseAmount");
    LimitOperation limit = Aggregation.limit(20);

    Aggregation agg = Aggregation.newAggregation(match, group, sort, limit);
    List<Document> results = mongoTemplate.aggregate(agg, "transactions", Document.class).getMappedResults();
    Map<String, Double> out = new HashMap<>();
    for (Document d : results) {
      String category = d.getString("_id");
      Number amt = (Number) d.get("expenseAmount");
      if (category != null && amt != null) out.put(category, amt.doubleValue());
    }
    return out;
  }
}

