package com.mpg.kantropos.exception;

public class CannotCreatePdfException extends RuntimeException {

  public CannotCreatePdfException(String message, Throwable exception) {
    super(message, exception);
  }
}
