package com.mpg.kantropos.controller.dtos;

import java.util.Collection;

public record CorporaDTO(Collection<CorpusDTO> availableCorpora, CorpusDTO defaultCorpus) {}
