package com.mpg.kantropos.controller.dtos;

import java.util.List;

public record ActiveDialogueDTO(
    List<ExchangeDTO> exchanges, Long lastExchangeId, List<ReferenceDTO> lastReferences) {}
