package de.naduda;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class NadudaApplication {

    public static void main(String[] args) {
        SpringApplication.run(NadudaApplication.class, args);
    }
}
