import { useEffect, useState } from "react";
import api from "./api";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const [destination, setDestination] = useState("");
  const [client, setClient] = useState("");
  const [message, setMessage] = useState("");

  /* =====================
     Cargar productos
     ===================== */
  useEffect(() => {
    api.get("/products")
      .then(res => setProducts(res.data || []))
      .catch(() => setMessage("❌ Error al cargar productos"));
  }, []);

  /* =====================
     Cargar órdenes
     ===================== */
const cargarOrdenes = () => {
  api.get("/orders")
    .then(res => setOrders(res.data || []))
    .catch(() => setMessage("❌ Error al cargar órdenes"));
};


useEffect(() => {
  cargarOrdenes();
}, []);


  /* =====================
     Carrito
     ===================== */
  const addToCart = (product) => {
    const existing = cart.find(p => p.id === product.id);

    if (existing) {
      if (existing.quantity + 1 > product.stock) {
        setMessage(`❌ Stock insuficiente (${product.stock})`);
        return;
      }

      setCart(cart.map(p =>
        p.id === product.id
          ? { ...p, quantity: p.quantity + 1 }
          : p
      ));
    } else {
      if (product.stock <= 0) {
        setMessage("❌ Producto sin stock");
        return;
      }

      setCart([...cart, { ...product, quantity: 1 }]);
    }

    setMessage("");
  };

  const updateQuantity = (id, qty) => {
    const product = cart.find(p => p.id === id);
    if (!product) return;

    if (qty <= 0 || qty > product.stock) {
      setMessage(`❌ Cantidad inválida. Stock disponible: ${product.stock}`);
      return;
    }

    setCart(cart.map(p =>
      p.id === id ? { ...p, quantity: qty } : p
    ));

    setMessage("");
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(p => p.id !== id));
  };

  /* =====================
     Total carrito
     ===================== */
  const totalCarrito = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  /* =====================
     Crear orden
     ===================== */
const comprar = () => {
  if (!client || !destination || cart.length === 0) {
    setMessage("❌ Complete todos los campos y agregue productos");
    return;
  }

  api.post("/orders", {
    cliente: client,
    destino: destination,
    detalles: cart.map(p => ({
      productoId: p.id,
      cantidad: p.quantity
    }))
  })
  .then(response => {

    //código 201
    if (response.status === 201) {
      setMessage(`✅ Orden creada con éxito (${response.status} ${response.statusText})`);
    } else {
      setMessage("⚠️ Orden creada, pero con respuesta inesperada");
    }

    // actualizar stock local
    cargarOrdenes();
    
    setProducts(prev =>
      prev.map(p => {
        const item = cart.find(c => c.id === p.id);
        return item
          ? { ...p, stock: p.stock - item.quantity }
          : p;
      })
    );

    setCart([]);
    setClient("");
    setDestination("");
  })
  .catch(err => {
    // Leer mensaje de error del backend
    if (err.response) {
      setMessage(`❌ ${err.response.data}`);
    } else {
      setMessage("❌ Error de conexión con el servidor");
    }
  });
};


  /* =====================
     Render
     ===================== */
  return (
    <div className="container">
      <h1>🛒 MicroShop</h1>

      {/* Productos */}
      <h2>Productos</h2>
      <ul className="product-list">
        {products.map(p => (
          <li key={p.id} className="product-card">
            <strong>{p.name}</strong>
            <p>💲 Precio: ${p.price}</p>
            <p>📦 Stock: {p.stock}</p>
            <button onClick={() => addToCart(p)}>
              Agregar al carrito
            </button>
          </li>
        ))}
      </ul>

      {/* Carrito */}
      {cart.length > 0 && (
        <div className="order-box">
          <h2>🛒 Carrito</h2>

          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <strong>{item.name}</strong>

              <input
                type="number"
                min="1"
                max={item.stock}
                value={item.quantity}
                onChange={e =>
                  updateQuantity(item.id, Number(e.target.value))
                }
              />

              <span>
                Subtotal: ${item.price * item.quantity}
              </span>

              <button onClick={() => removeFromCart(item.id)}>❌</button>
            </div>
          ))}

          <h3>Total productos: ${totalCarrito}</h3>

          <input
            type="text"
            placeholder="Nombre del cliente"
            value={client}
            onChange={e => setClient(e.target.value)}
          />

          <input
            type="text"
            placeholder="Destino"
            value={destination}
            onChange={e => setDestination(e.target.value)}
          />

          <button className="buy-btn" onClick={comprar}>
            Comprar
          </button>
        </div>
      )}

      {/* Historial de órdenes */}
      <h2>Órdenes</h2>

      {orders.length === 0 && <p>No hay órdenes registradas</p>}

     <ul className="order-list">
        {orders.map(order => {
          const totalOrden =
            order.detalles.reduce((acc, d) => {
              const prod = products.find(p => p.id === d.productoId);
              return prod ? acc + prod.price * d.cantidad : acc;
            }, 0) + order.costoEnvio;

          return (
            <li key={order.id} className="order-card-horizontal">
              <div className="order-main">
                <div>
                  <strong>🧾 Orden #{order.id}</strong>
                  <p>👤 {order.cliente}</p>
                  <p>📍 {order.destino}</p>
                </div>

                <div>
                  <p>🚚 Envío: ${order.costoEnvio}</p>
                  <p><strong>💰 Total: ${totalOrden}</strong></p>
                </div>

                <div>
                  <button
                    onClick={() =>
                      setExpandedOrderId(
                        expandedOrderId === order.id ? null : order.id
                      )
                    }
                  >
                    {expandedOrderId === order.id ? "Ocultar" : "Ver más"}
                  </button>
                </div>
              </div>

              {expandedOrderId === order.id && (
                <div className="order-details">
                  <h4>🛍 Productos</h4>
                  <ul>
                    {order.detalles.map(d => {
                      const prod = products.find(p => p.id === d.productoId);

                      return (
                        <li key={d.id}>
                          {prod
                            ? (
                              <>
                                <strong>{prod.name}</strong> — 
                                Cantidad: {d.cantidad} — 
                                Precio: ${prod.price}
                              </>
                            )
                            : (
                              <>
                                Producto ID: {d.productoId} — 
                                Cantidad: {d.cantidad}
                              </>
                            )
                          }
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>


      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default App;
