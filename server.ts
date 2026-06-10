import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Stripe from "stripe";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Stripe Checkout
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const stripeKey = process.env.STRIPE_SECRET_KEY;
      if (!stripeKey) {
        throw new Error("STRIPE_SECRET_KEY is not defined");
      }
      
      const stripe = new Stripe(stripeKey, {
        apiVersion: "2023-10-16" as any,
      });

      const { requestDetails } = req.body;
      const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;

      // Standard booking fee of ₹499
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "inr",
              product_data: {
                name: `AC Service Booking Fee`,
                description: `Service needed: ${requestDetails?.serviceNeeded || 'General AC Service'}`,
              },
              unit_amount: 49900, // ₹499 in paise
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${appUrl}/payment-success`,
        cancel_url: `${appUrl}/payment-cancel`,
      });

      res.json({ id: session.id, url: session.url });
    } catch (error: any) {
      console.error("Stripe error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
