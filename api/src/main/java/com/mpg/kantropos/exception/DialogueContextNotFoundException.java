package com.mpg.kantropos.exception;

public class DialogueContextNotFoundException extends RuntimeException {
  public DialogueContextNotFoundException(String contextId) {
    super(String.format("DialogueContext not found for contextId '%s'", contextId));
  }
}
