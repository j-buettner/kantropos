package com.mpg.kantropos.service;

import com.mpg.kantropos.exception.ExchangeNotFoundException;
import com.mpg.kantropos.model.DeepSearch;
import com.mpg.kantropos.model.Exchange;
import com.mpg.kantropos.repository.ExchangeRepository;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeepSearchRecorder {

  private final ExchangeRepository exchangeRepository;

  public DeepSearchRecorder(ExchangeRepository exchangeRepository) {
    this.exchangeRepository = exchangeRepository;
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void initializeDeepSearch(Long exchangeId) {
    var exchange = getExchange(exchangeId);
    exchange.setDeepSearch(new DeepSearch());
    exchangeRepository.save(exchange);
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public Exchange saveFollowUp(Long exchangeId, Exchange followUp) {
    var exchange = getExchange(exchangeId);
    var deepSearch = getDeepSearch(exchange);
    deepSearch.addFollowUp(followUp);
    exchangeRepository.save(exchange);
    return deepSearch.getFollowUps().getLast();
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void saveSynthesizedAnswer(
      Long exchangeId, String synthesizedAnswer, Optional<String> thinking) {
    var exchange = getExchange(exchangeId);
    var deepSearch = getDeepSearch(exchange);
    deepSearch.setSynthesizedAnswer(synthesizedAnswer);
    thinking.ifPresent(deepSearch::setThinking);
    exchangeRepository.save(exchange);
  }

  private Exchange getExchange(Long exchangeId) {
    return exchangeRepository
        .findById(exchangeId)
        .orElseThrow(() -> new ExchangeNotFoundException(exchangeId));
  }

  private DeepSearch getDeepSearch(Exchange exchange) {
    var deepSearch = exchange.getDeepSearch();
    if (deepSearch == null) {
      throw new IllegalStateException(
          "DeepSearch not initialized for exchange " + exchange.getId());
    }
    return deepSearch;
  }
}
