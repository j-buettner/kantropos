package com.mpg.kantropos.service;

import com.mpg.kantropos.exception.CannotCreatePdfException;
import com.mpg.kantropos.model.DeepSearch;
import com.mpg.kantropos.model.Exchange;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.vladsch.flexmark.ext.tables.TablesExtension;
import com.vladsch.flexmark.html.HtmlRenderer;
import com.vladsch.flexmark.parser.Parser;
import com.vladsch.flexmark.util.data.MutableDataSet;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;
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
            DeepSearch deepSearch = exchange.getDeepSearch();
            if( deepSearch != null){
              stringBuilder
                  .append("### Deep Search\n\n");
              AtomicInteger followUpCounter = new AtomicInteger(1);
              deepSearch.getFollowUps().forEach(
                followUpExchange -> {
                      int counter = followUpCounter.getAndIncrement();
                      stringBuilder
                          .append("#### Follow-Up Question ")
                          .append(counter)
                          .append("\n\n")
                          .append(followUpExchange.getQuestion())
                          .append("\n\n")
                          .append("#### Follow-Up Answer ")
                          .append(counter)
                          .append("\n\n")
                          .append(followUpExchange.getAnswer())
                          .append("\n\n");
              });
              var synthesizedAnswer = deepSearch.getSynthesizedAnswer();
              if (synthesizedAnswer != null && !synthesizedAnswer.isEmpty()) {
                stringBuilder
                    .append("#### Deep Search Final Answer\n\n")
                    .append(synthesizedAnswer)
                    .append("\n\n");
              }
           }
        });
    return stringBuilder.toString().replaceAll("<br>", "<br />").replaceAll("\u2011", "-");
  }

  private String transformMarkdownToHtml(String markdown, Instant timestamp) {
    var mutableDataSetOptions = new MutableDataSet();
    mutableDataSetOptions.set(Parser.EXTENSIONS, List.of(TablesExtension.create()));

    var markdownToHtmlParser = Parser.builder(mutableDataSetOptions).build();
    var htmlRenderer = HtmlRenderer.builder(mutableDataSetOptions).build();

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

    /* Table styling */
    table {
        width: 100%%;
        table-layout: fixed;
        border-collapse: collapse;
        margin: 12px 0;
        font-size: 10pt;
    }

    th, td {
        border: 1px solid #444;
        padding: 6px 8px;
        vertical-align: top;
        word-wrap: break-word;
        overflow-wrap: break-word;
        word-break: break-all;
    }

    th {
        background-color: #f0f0f0;
        font-weight: bold;
    }

    tbody tr:nth-child(even) {
        background-color: #fafafa;
    }

    tr {
        page-break-inside: avoid;
    }

    td p {
        margin: 0.2em 0;
    }

    td ul {
        margin: 0.3em 0 0.3em 1em;
        padding: 0;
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
