package com.mpg.kantropos.controller.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mpg.kantropos.model.Exchange;
import java.util.Collection;

public record ExchangeDTO(
    Long exchangeId,
    String question,
    String answer,
    Collection<String> corpora,
    @JsonInclude(JsonInclude.Include.NON_NULL) DeepSearchDTO deepSearch) {
  public ExchangeDTO(Exchange exchange) {
    this(
        exchange.getId(),
        exchange.getQuestion(),
        exchange.getAnswer(),
        exchange.getCorpora(),
        exchange.getDeepSearch() == null ? null : new DeepSearchDTO(exchange.getDeepSearch()));
  }
}
