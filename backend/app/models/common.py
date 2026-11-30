from typing import Literal

# Visitor submissions start as "pending" and are public only once "approved".
Status = Literal["pending", "approved", "rejected"]
