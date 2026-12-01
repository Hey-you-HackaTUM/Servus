package de.naduda.infrastructure.web;

import java.util.Map;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import de.naduda.shared.error.ChallengePausedException;
import de.naduda.shared.error.CodeTakenException;
import de.naduda.shared.error.DomainException;
import de.naduda.shared.error.InvalidPictureException;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.error.NotFoundException;
import de.naduda.shared.error.PictureTooLargeException;
import de.naduda.shared.error.QueueFullException;
import de.naduda.shared.error.TooManyRequestsException;
import de.naduda.shared.error.UploadsClosedException;

/** Turns what a service refuses into an HTTP answer, so services never deal with HTTP themselves. */
@RestControllerAdvice
public class ApiExceptionHandler {

    static final Map<Class<? extends DomainException>, Integer> STATUS = Map.of(
            InvalidRequestException.class, 400,
            UploadsClosedException.class, 403,
            NotFoundException.class, 404,
            ChallengePausedException.class, 409,
            CodeTakenException.class, 409,
            PictureTooLargeException.class, 413,
            InvalidPictureException.class, 422,
            TooManyRequestsException.class, 429,
            QueueFullException.class, 503);

    @ExceptionHandler(DomainException.class)
    public ProblemDetail refused(DomainException exception) {
        int status = STATUS.getOrDefault(exception.getClass(), 500);
        return ProblemDetail.forStatusAndDetail(HttpStatusCode.valueOf(status), exception.getMessage());
    }

    /** The upload was cut off by the server's size limit before it reached the app. */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ProblemDetail tooLarge(MaxUploadSizeExceededException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatusCode.valueOf(413), "The picture is larger than 8 MB");
    }
}
