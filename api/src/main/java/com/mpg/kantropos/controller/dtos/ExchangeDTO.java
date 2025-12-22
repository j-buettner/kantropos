package com.mpg.kantropos.controller.dtos;

import java.util.Collection;

public record ExchangeDTO(
    Long exchangeId, String question, String answer, Collection<String> corpora) {}
