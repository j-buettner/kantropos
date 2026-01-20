package com.mpg.kantropos.exception;

public class MismatchedExchangeException extends IllegalArgumentException {
  public MismatchedExchangeException(Long exchangeId) {
    super(String.format("'%s' is not the latest exchangeId", exchangeId));
  }
}
