from fastapi import FastAPI
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Shipping Service")

# ===============================
# MODELO DE ENTRADA
# ===============================
class ShippingRequest(BaseModel):
    product_ids: List[int]
    destination: str

# ===============================
# ENDPOINT PRINCIPAL
# ===============================
@app.post("/calculate")
def calculate_shipping(request: ShippingRequest):
    """
    $5 por producto
    """

    shipping_cost = len(request.product_ids) * 5

    return {
        "destination": request.destination,
        "shipping_cost": shipping_cost
    }
