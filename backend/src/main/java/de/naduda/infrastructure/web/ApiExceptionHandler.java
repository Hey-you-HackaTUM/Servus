package de.naduda.infrastructure.web;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import de.naduda.shared.error.ChallengePausedException;
import de.naduda.shared.error.CodeTakenException;
import de.naduda.shared.error.DomainException;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.error.NotFoundException;
import de.naduda.shared.error.QueueFullException;
import de.naduda.shared.error.TooManyRequestsException;
import de.naduda.shared.error.UploadsClosedException;

/** Turns what a service refuses into an HTTP answer, so services never deal with HTTP themselves. */
@RestControllerAdvice
public class ApiExceptionHandler {

    static final Map<Class<? extends DomainException>, HttpStatus> STATUS = Map.of(
            InvalidRequestException.class, HttpStatus.BAD_REQUEST,
            NotFoundException.class, HttpStatus.NOT_FOUND,
            UploadsClosedException.class, HttpStatus.FORBIDDEN,
            ChallengePausedException.class, HttpStatus.CONFLICT,
            CodeTakenException.class, HttpStatus.CONFLICT,
            TooManyRequestsException.class, HttpStatus.TOO_MANY_REQUESTS,
            QueueFullException.class, HttpStatus.SERVICE_UNAVAILABLE);

    @ExceptionHandler(DomainException.class)
    public ProblemDetail refused(DomainException exception) {
        HttpStatus status = STATUS.getOrDefault(exception.getClass(), HttpStatus.INTERNAL_SERVER_ERROR);
        return ProblemDetail.forStatusAndDetail(status, exception.getMessage());
    }
}
