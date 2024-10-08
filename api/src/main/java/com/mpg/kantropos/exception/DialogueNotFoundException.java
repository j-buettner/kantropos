package com.mpg.kantropos.exception;

public class DialogueNotFoundException extends RuntimeException {
  public DialogueNotFoundException(String dialogueId) {
    super(String.format("Dialogue not found for dialogueId '%s'", dialogueId));
  }
}
