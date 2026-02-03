package com.mpg.kantropos.controller.dtos;

import java.util.List;

public record RagRequestBody(String question, String corpus, List<ExchangeDTO> context) {}
