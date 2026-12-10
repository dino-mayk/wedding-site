package com.wedding;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class RsvpController {

    private static final Logger log =
            LoggerFactory.getLogger(RsvpController.class);

    private final TelegramService telegram;

    @Value("${wedding.date}")
    private LocalDate weddingDate;

    public RsvpController(TelegramService telegram) {
        this.telegram = telegram;
    }

    @GetMapping("/config")
    public Map<String, String> config() {
        return Map.of(
                "weddingDate",
                weddingDate.format(
                        DateTimeFormatter.ofPattern("d MMMM yyyy",
                                Locale.forLanguageTag("ru"))
                ),
                "weddingDateShort",
                weddingDate.format(
                        DateTimeFormatter.ofPattern("dd.MM.yyyy")
                )
        );
    }

    @PostMapping("/rsvp")
    public ResponseEntity<Map<String, String>> rsvp(
            @Valid @RequestBody RsvpRequest body) {
        try {
            telegram.sendRsvp(body);
            return ResponseEntity.ok(Map.of("status", "ok"));
        } catch (Exception e) {
            log.error("Не удалось отправить в Telegram", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of(
                            "error",
                            "Не получилось отправить ответ. Попробуйте позже"
                    ));
        }
    }

    @ExceptionHandler(
            org.springframework.web.bind.MethodArgumentNotValidException.class
    )
    public ResponseEntity<Map<String, String>> invalid() {
        return ResponseEntity.badRequest().body(Map.of(
                "error",
                "Проверьте, что имя заполнено, и попробуйте снова"
        ));
    }
}