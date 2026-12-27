package com.vijaypustak.backend;

import com.vijaypustak.backend.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class VpbApplication {

    public static void main(String[] args) {
        SpringApplication.run(VpbApplication.class, args);
    }
}
