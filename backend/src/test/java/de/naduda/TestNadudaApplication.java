package de.naduda;

import org.springframework.boot.SpringApplication;

public class TestNadudaApplication {

    public static void main(String[] args) {
        SpringApplication.from(NadudaApplication::main).with(TestcontainersConfiguration.class).run(args);
    }

}
