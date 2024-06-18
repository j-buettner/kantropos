package com.kantropos.mvp.exception;

public class MetadataNotFoundException extends RuntimeException {
  public MetadataNotFoundException(String key) {
    super(String.format("Metadata not found for key '%s'", key));
  }
}
