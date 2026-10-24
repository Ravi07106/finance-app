package com.personalfinance.api.repo;

import com.personalfinance.api.model.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TransactionRepository extends MongoRepository<Transaction, String> {
}

