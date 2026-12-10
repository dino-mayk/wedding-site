package com.wedding;

import jakarta.validation.constraints.*;

import java.util.List;

public record RsvpRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull Boolean attending,
        @Min(1) @Max(11) Integer guests,
        @Size(max = 10) List<@NotBlank @Size(max = 100) String> companions,
        @Size(max = 300) String food,
        @Size(max = 200) String drinks,
        @Size(max = 600) String message,
        @Size(max = 0) String website // honeypot: у людей всегда пустое
) {}