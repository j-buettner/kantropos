package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.MetadataDTO;
import com.mpg.kantropos.exception.MetadataNotFoundException;
import com.mpg.kantropos.model.Metadata;
import com.mpg.kantropos.repository.MetadataRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MetadataService {
  private final MetadataRepository metadataRepository;
  private final HtmlDecoder htmlDecoder;
  
  public MetadataService(MetadataRepository metadataRepository, HtmlDecoder htmlDecoder) {
    this.metadataRepository = metadataRepository;
    this.htmlDecoder = htmlDecoder;
  }
  
  @Transactional(readOnly = true)
  public Set<MetadataDTO> getMetadata(List<String> keys) {
    return keys.stream()
        .distinct()
        .map(this::getMetadata)
        .collect(Collectors.toSet());
  }
  
  private MetadataDTO getMetadata(String key) {
    return metadataRepository.findByKey(key)
        .map(this::decodeMetadata).orElseThrow(() -> new MetadataNotFoundException(key));
  }
  
  private MetadataDTO decodeMetadata(Metadata metadata) {
    var decodedTitle = htmlDecoder.doubleUnescapeHtml(metadata.getTitle());
    var decodedAbstract = htmlDecoder.doubleUnescapeHtml(metadata.getPaperAbstract());
    return new MetadataDTO(
        metadata.getKey(),
        metadata.getPublicationYear(),
        metadata.getAuthors(),
        decodedTitle,
        decodedAbstract
    );
  }
}
