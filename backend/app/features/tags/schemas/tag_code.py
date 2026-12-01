from typing import Annotated

from pydantic import StringConstraints

# Codes are short and printable: letters, digits, dashes. Stored upper case.
TagCode = Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9-]{3,16}$")]
