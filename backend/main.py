from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta
import uuid, random

app = FastAPI(title="Marketplace API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ── In-memory DB ──────────────────────────────────────────────────────────────
sellers_db:  dict = {}
products_db: dict = {}
orders_db:   dict = {}
payouts_db:  dict = {}

# ── Schemas ───────────────────────────────────────────────────────────────────
class SellerCreate(BaseModel):
    name:        str
    email:       str
    store_name:  str
    category:    str
    commission:  float = 10.0   # platform commission %
    description: Optional[str] = ""

class SellerUpdate(BaseModel):
    name:        Optional[str] = None
    store_name:  Optional[str] = None
    category:    Optional[str] = None
    commission:  Optional[float] = None
    description: Optional[str] = None
    active:      Optional[bool] = None

class ProductCreate(BaseModel):
    seller_id:   str
    name:        str
    description: Optional[str] = ""
    price:       float
    category:    str
    stock:       int = 0
    image_emoji: Optional[str] = "📦"

class ProductUpdate(BaseModel):
    name:        Optional[str] = None
    description: Optional[str] = None
    price:       Optional[float] = None
    stock:       Optional[int] = None
    active:      Optional[bool] = None
    image_emoji: Optional[str] = None

class OrderCreate(BaseModel):
    product_id:     str
    quantity:       int = 1
    customer_name:  str
    customer_email: str

class PayoutCreate(BaseModel):
    seller_id: str
    amount:    float
    note:      Optional[str] = ""

# ── Helpers ───────────────────────────────────────────────────────────────────
def seller_stats(seller_id: str) -> dict:
    seller_orders = [o for o in orders_db.values() if o["seller_id"] == seller_id]
    seller_products = [p for p in products_db.values() if p["seller_id"] == seller_id]
    total_revenue = sum(o["seller_amount"] for o in seller_orders if o["status"] != "cancelled")
    paid_out = sum(p["amount"] for p in payouts_db.values() if p["seller_id"] == seller_id)
    return {
        "total_orders":   len(seller_orders),
        "total_products": len(seller_products),
        "total_revenue":  round(total_revenue, 2),
        "paid_out":       round(paid_out, 2),
        "balance":        round(total_revenue - paid_out, 2),
    }

# ── Seller routes ─────────────────────────────────────────────────────────────
@app.get("/sellers")
def list_sellers(active_only: bool = False):
    sellers = list(sellers_db.values())
    if active_only:
        sellers = [s for s in sellers if s["active"]]
    result = []
    for s in sorted(sellers, key=lambda x: x["created_at"], reverse=True):
        result.append({**s, **seller_stats(s["id"])})
    return result

@app.post("/sellers", status_code=201)
def create_seller(body: SellerCreate):
    s = {
        "id":          str(uuid.uuid4()),
        "name":        body.name,
        "email":       body.email,
        "store_name":  body.store_name,
        "category":    body.category,
        "commission":  body.commission,
        "description": body.description or "",
        "active":      True,
        "created_at":  datetime.utcnow().isoformat(),
    }
    sellers_db[s["id"]] = s
    return {**s, **seller_stats(s["id"])}

@app.get("/sellers/{seller_id}")
def get_seller(seller_id: str):
    s = sellers_db.get(seller_id)
    if not s: raise HTTPException(404, "Seller not found")
    products = [p for p in products_db.values() if p["seller_id"] == seller_id]
    orders   = [o for o in orders_db.values() if o["seller_id"] == seller_id]
    return {**s, **seller_stats(seller_id), "products": products, "recent_orders": orders[:10]}

@app.patch("/sellers/{seller_id}")
def update_seller(seller_id: str, body: SellerUpdate):
    s = sellers_db.get(seller_id)
    if not s: raise HTTPException(404, "Seller not found")
    for f, v in body.dict(exclude_none=True).items():
        s[f] = v
    return {**s, **seller_stats(seller_id)}

@app.delete("/sellers/{seller_id}", status_code=204)
def delete_seller(seller_id: str):
    if seller_id not in sellers_db: raise HTTPException(404, "Seller not found")
    del sellers_db[seller_id]

# ── Product routes ────────────────────────────────────────────────────────────
@app.get("/products")
def list_products(seller_id: Optional[str] = None, category: Optional[str] = None,
                  search: Optional[str] = None, in_stock: bool = False):
    prods = list(products_db.values())
    if seller_id:  prods = [p for p in prods if p["seller_id"] == seller_id]
    if category:   prods = [p for p in prods if p["category"] == category]
    if in_stock:   prods = [p for p in prods if p["stock"] > 0]
    if search:
        q = search.lower()
        prods = [p for p in prods if q in p["name"].lower() or q in p["description"].lower()]
    # enrich with seller name
    result = []
    for p in sorted(prods, key=lambda x: x["created_at"], reverse=True):
        seller = sellers_db.get(p["seller_id"], {})
        result.append({**p, "store_name": seller.get("store_name", "Unknown")})
    return result

@app.post("/products", status_code=201)
def create_product(body: ProductCreate):
    if body.seller_id not in sellers_db: raise HTTPException(404, "Seller not found")
    p = {
        "id":          str(uuid.uuid4()),
        "seller_id":   body.seller_id,
        "name":        body.name,
        "description": body.description or "",
        "price":       body.price,
        "category":    body.category,
        "stock":       body.stock,
        "image_emoji": body.image_emoji or "📦",
        "active":      True,
        "sales_count": 0,
        "created_at":  datetime.utcnow().isoformat(),
    }
    products_db[p["id"]] = p
    seller = sellers_db.get(body.seller_id, {})
    return {**p, "store_name": seller.get("store_name", "")}

@app.patch("/products/{product_id}")
def update_product(product_id: str, body: ProductUpdate):
    p = products_db.get(product_id)
    if not p: raise HTTPException(404, "Product not found")
    for f, v in body.dict(exclude_none=True).items():
        p[f] = v
    seller = sellers_db.get(p["seller_id"], {})
    return {**p, "store_name": seller.get("store_name", "")}

@app.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: str):
    if product_id not in products_db: raise HTTPException(404, "Product not found")
    del products_db[product_id]

# ── Order routes ──────────────────────────────────────────────────────────────
@app.get("/orders")
def list_orders(seller_id: Optional[str] = None, status: Optional[str] = None):
    orders = list(orders_db.values())
    if seller_id: orders = [o for o in orders if o["seller_id"] == seller_id]
    if status:    orders = [o for o in orders if o["status"] == status]
    return sorted(orders, key=lambda x: x["created_at"], reverse=True)

@app.post("/orders", status_code=201)
def create_order(body: OrderCreate):
    product = products_db.get(body.product_id)
    if not product: raise HTTPException(404, "Product not found")
    if product["stock"] < body.quantity:
        raise HTTPException(400, f"Insufficient stock (available: {product['stock']})")
    seller = sellers_db.get(product["seller_id"])
    if not seller: raise HTTPException(404, "Seller not found")

    subtotal       = round(product["price"] * body.quantity, 2)
    commission_amt = round(subtotal * seller["commission"] / 100, 2)
    seller_amount  = round(subtotal - commission_amt, 2)

    order = {
        "id":             str(uuid.uuid4()),
        "product_id":     body.product_id,
        "product_name":   product["name"],
        "seller_id":      product["seller_id"],
        "seller_name":    seller["store_name"],
        "quantity":       body.quantity,
        "unit_price":     product["price"],
        "subtotal":       subtotal,
        "commission_pct": seller["commission"],
        "commission_amt": commission_amt,
        "seller_amount":  seller_amount,
        "customer_name":  body.customer_name,
        "customer_email": body.customer_email,
        "status":         "pending",
        "created_at":     datetime.utcnow().isoformat(),
    }
    orders_db[order["id"]] = order

    # Deduct stock
    product["stock"]       -= body.quantity
    product["sales_count"] += body.quantity
    return order

@app.patch("/orders/{order_id}/status")
def update_order_status(order_id: str, status: str):
    order = orders_db.get(order_id)
    if not order: raise HTTPException(404, "Order not found")
    valid = ["pending", "confirmed", "shipped", "delivered", "cancelled"]
    if status not in valid:
        raise HTTPException(400, f"Invalid status. Must be one of: {valid}")
    order["status"] = status
    return order

# ── Payout routes ─────────────────────────────────────────────────────────────
@app.get("/payouts")
def list_payouts(seller_id: Optional[str] = None):
    payouts = list(payouts_db.values())
    if seller_id: payouts = [p for p in payouts if p["seller_id"] == seller_id]
    return sorted(payouts, key=lambda x: x["created_at"], reverse=True)

@app.post("/payouts", status_code=201)
def create_payout(body: PayoutCreate):
    if body.seller_id not in sellers_db: raise HTTPException(404, "Seller not found")
    stats = seller_stats(body.seller_id)
    if body.amount > stats["balance"]:
        raise HTTPException(400, f"Amount exceeds available balance (${stats['balance']:.2f})")
    payout = {
        "id":         str(uuid.uuid4()),
        "seller_id":  body.seller_id,
        "seller_name": sellers_db[body.seller_id]["store_name"],
        "amount":     body.amount,
        "note":       body.note or "",
        "created_at": datetime.utcnow().isoformat(),
    }
    payouts_db[payout["id"]] = payout
    return payout

# ── Stats / overview ──────────────────────────────────────────────────────────
@app.get("/stats")
def get_stats():
    orders  = list(orders_db.values())
    active  = [o for o in orders if o["status"] != "cancelled"]
    gmv     = sum(o["subtotal"]       for o in active)
    revenue = sum(o["commission_amt"] for o in active)
    paid    = sum(p["amount"]         for p in payouts_db.values())
    cats    = {}
    for p in products_db.values():
        cats[p["category"]] = cats.get(p["category"], 0) + 1
    return {
        "total_sellers":  len(sellers_db),
        "active_sellers": sum(1 for s in sellers_db.values() if s["active"]),
        "total_products": len(products_db),
        "total_orders":   len(orders),
        "gmv":            round(gmv, 2),
        "platform_revenue": round(revenue, 2),
        "total_payouts":  round(paid, 2),
        "categories":     cats,
    }

# ── Demo seed ─────────────────────────────────────────────────────────────────
@app.post("/demo/seed")
def seed_demo():
    sellers_db.clear(); products_db.clear(); orders_db.clear(); payouts_db.clear()

    demo_sellers = [
        {"name": "Alice Chen",   "email": "alice@example.com",  "store_name": "TechGadgets",    "category": "Electronics", "commission": 12.0, "description": "Premium tech accessories"},
        {"name": "Bob Smith",    "email": "bob@example.com",    "store_name": "StyleHub",        "category": "Fashion",     "commission": 15.0, "description": "Trendy clothing & accessories"},
        {"name": "Carol Davis",  "email": "carol@example.com",  "store_name": "HomeNest",        "category": "Home",        "commission": 10.0, "description": "Quality home goods"},
        {"name": "David Kim",    "email": "david@example.com",  "store_name": "FreshGrocer",     "category": "Food",        "commission": 8.0,  "description": "Farm-fresh produce"},
        {"name": "Eva Martinez", "email": "eva@example.com",    "store_name": "ArtisanCrafts",   "category": "Arts",        "commission": 18.0, "description": "Handmade unique pieces"},
    ]
    created_sellers = []
    for sd in demo_sellers:
        s = {**sd, "id": str(uuid.uuid4()), "active": True, "created_at": datetime.utcnow().isoformat()}
        sellers_db[s["id"]] = s
        created_sellers.append(s)

    demo_products = [
        ("Wireless Earbuds Pro",  "Crystal-clear audio", 89.99,  "Electronics", 45, "🎧"),
        ("Smart Watch Series X",  "Health & fitness",    199.99, "Electronics", 20, "⌚"),
        ("USB-C Hub 7-in-1",      "All your ports",      49.99,  "Electronics", 60, "🔌"),
        ("Leather Jacket Classic","Genuine leather",     249.99, "Fashion",     15, "🧥"),
        ("Summer Dress Floral",   "Light & breezy",      69.99,  "Fashion",     30, "👗"),
        ("Sneakers Urban Edge",   "Street style",        129.99, "Fashion",     25, "👟"),
        ("Bamboo Cutting Board",  "Eco-friendly",        34.99,  "Home",        50, "🪵"),
        ("Scented Candle Set",    "6 relaxing scents",   42.99,  "Home",        80, "🕯"),
        ("Organic Coffee Blend",  "Single-origin beans", 24.99,  "Food",        100,"☕"),
        ("Artisan Honey Jar",     "Raw wildflower",      18.99,  "Food",        75, "🍯"),
        ("Hand-painted Mug",      "Unique ceramic art",  55.99,  "Arts",        20, "🎨"),
        ("Woven Wall Tapestry",   "Boho style decor",    89.99,  "Arts",        12, "🖼"),
    ]

    cats = {"Electronics": 0, "Fashion": 1, "Home": 2, "Food": 3, "Arts": 4}
    for name, desc, price, cat, stock, emoji in demo_products:
        seller = created_sellers[cats[cat]]
        p = {"id": str(uuid.uuid4()), "seller_id": seller["id"], "name": name,
             "description": desc, "price": price, "category": cat, "stock": stock,
             "image_emoji": emoji, "active": True, "sales_count": 0,
             "created_at": datetime.utcnow().isoformat()}
        products_db[p["id"]] = p

    # Generate 30 random orders
    prod_list = list(products_db.values())
    customer_names  = ["James Wilson", "Sara Lee", "Mike Johnson", "Emma Brown", "Tom Harris"]
    statuses = ["pending", "confirmed", "shipped", "delivered", "delivered", "delivered"]
    for i in range(30):
        prod    = random.choice(prod_list)
        seller  = sellers_db[prod["seller_id"]]
        qty     = random.randint(1, 3)
        subtotal       = round(prod["price"] * qty, 2)
        commission_amt = round(subtotal * seller["commission"] / 100, 2)
        order = {
            "id":             str(uuid.uuid4()),
            "product_id":     prod["id"],
            "product_name":   prod["name"],
            "seller_id":      prod["seller_id"],
            "seller_name":    seller["store_name"],
            "quantity":       qty,
            "unit_price":     prod["price"],
            "subtotal":       subtotal,
            "commission_pct": seller["commission"],
            "commission_amt": commission_amt,
            "seller_amount":  round(subtotal - commission_amt, 2),
            "customer_name":  random.choice(customer_names),
            "customer_email": "customer@example.com",
            "status":         random.choice(statuses),
            "created_at":     (datetime.utcnow() - timedelta(days=random.randint(0, 30))).isoformat(),
        }
        orders_db[order["id"]] = order
        prod["sales_count"] += qty

    return {"sellers": len(sellers_db), "products": len(products_db), "orders": len(orders_db)}

@app.get("/")
def root():
    return {"message": "Marketplace API running", "docs": "/docs"}
