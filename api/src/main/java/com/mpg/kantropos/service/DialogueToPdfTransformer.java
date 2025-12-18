package com.mpg.kantropos.service;

import com.mpg.kantropos.exception.CannotCreatePdfException;
import com.mpg.kantropos.model.Exchange;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.vladsch.flexmark.html.HtmlRenderer;
import com.vladsch.flexmark.parser.Parser;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DialogueToPdfTransformer {

  public byte[] transformExchangesToPdf(List<Exchange> exchanges, Instant timestamp) {
    return renderPdf(transformMarkdownToHtml(transformExchangesToMarkdown(exchanges), timestamp));
  }

  private String transformExchangesToMarkdown(List<Exchange> exchanges) {
    var stringBuilder = new StringBuilder(16_384);
    exchanges.forEach(
        exchange -> {
          stringBuilder
              .append("### Question\n\n")
              .append(exchange.getQuestion())
              .append("\n\n")
              .append("### Answer\n\n")
              .append(exchange.getAnswer())
              .append("\n\n");
        });
    return stringBuilder.toString();
  }

  private String transformMarkdownToHtml(String markdown, Instant timestamp) {
    var markdownToHtmlParser = Parser.builder().build();
    var htmlRenderer = HtmlRenderer.builder().build();

    var dialogueHtml = htmlRenderer.render(markdownToHtmlParser.parse(markdown));
    var formatter =
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss").withZone(ZoneId.systemDefault());
    return """
    <html>
    <head>
    <style>
    @page {
        size: A4;
        margin: 2.5cm;
    }

    body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
    }

    /* Title styling */
    .title {
        text-align: center;
        font-size: 20pt;
        font-weight: bold;
        margin-bottom: 1cm;
    }

    .timestamp {
        margin-bottom: 1cm;
    }
    </style>
    </head>
    <body>

    <div class="title">Kantropos</div>

    <div class="timestamp">Generated on: %s</div>
    %s

    </body>
    </html>
    """
        .formatted(formatter.format(timestamp), dialogueHtml);
  }

  private byte[] renderPdf(String html) {
    var baos = new ByteArrayOutputStream();
    var pdfRendererBuilder = new PdfRendererBuilder();
    pdfRendererBuilder.withHtmlContent(html, null);
    pdfRendererBuilder.toStream(baos);
    try {
      pdfRendererBuilder.run();
    } catch (IOException e) {
      throw new CannotCreatePdfException(String.format("Cannot render PDF: \"%s\"", html), e);
    }
    return baos.toByteArray();
  }
}
