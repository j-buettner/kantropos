package com.mpg.kantropos.controller.dtos;

import java.util.List;

public record RagRequestBody(List<ExchangeDTO> context, String question) {}
