package com.mpg.kantropos.exception;

public class ExchangeNotFoundException extends RuntimeException {

  public ExchangeNotFoundException(String dialogueId, Long exchangeId) {
    super(
        String.format(
            "Exchange not found for dialogueId '%s' and exchangeId '%s'", dialogueId, exchangeId));
  }
}
