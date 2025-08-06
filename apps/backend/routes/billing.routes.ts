import express from "express";
import { authMiddleware } from "../middleware";
import Stripe from "stripe";

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia"
});

// Create customer portal session
router.post("/portal", authMiddleware, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Get user's email from Clerk - you might need to adapt this based on your user system
    // For now, we'll assume the email is passed in the request or retrieved from your user system
    const userEmail = req.body.email || `user-${req.userId}@example.com`; // Adapt this

    // Find or create Stripe customer
    let customers = await stripe.customers.list({
      email: userEmail,
      limit: 1
    });

    let customerId: string;
    
    if (customers.data.length === 0) {
      // Create new customer
      const customer = await stripe.customers.create({
        email: userEmail,
        metadata: {
          userId: req.userId
        }
      });
      customerId = customer.id;
    } else {
      customerId = customers.data[0].id;
    }

    // Create billing portal session
    const origin = req.headers.origin || "http://localhost:3000";
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/dashboard`,
    });

    res.json({ url: portalSession.url });

  } catch (error) {
    console.error("Billing portal error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create billing portal session"
    });
  }
});

// Get customer's subscription status
router.get("/subscription", authMiddleware, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const userEmail = req.body.email || `user-${req.userId}@example.com`; // Adapt this

    // Find Stripe customer
    const customers = await stripe.customers.list({
      email: userEmail,
      limit: 1
    });

    if (customers.data.length === 0) {
      return res.json({
        hasSubscription: false,
        subscription: null
      });
    }

    const customerId = customers.data[0].id;

    // Get active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'active',
      limit: 1
    });

    if (subscriptions.data.length === 0) {
      return res.json({
        hasSubscription: false,
        subscription: null
      });
    }

    const subscription = subscriptions.data[0];
    
    res.json({
      hasSubscription: true,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        plan: {
          id: subscription.items.data[0].price.id,
          nickname: subscription.items.data[0].price.nickname,
          amount: subscription.items.data[0].price.unit_amount,
          currency: subscription.items.data[0].price.currency,
          interval: subscription.items.data[0].price.recurring?.interval
        }
      }
    });

  } catch (error) {
    console.error("Subscription check error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to check subscription"
    });
  }
});

// Get billing history
router.get("/history", authMiddleware, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const userEmail = req.body.email || `user-${req.userId}@example.com`; // Adapt this

    // Find Stripe customer
    const customers = await stripe.customers.list({
      email: userEmail,
      limit: 1
    });

    if (customers.data.length === 0) {
      return res.json({ invoices: [] });
    }

    const customerId = customers.data[0].id;

    // Get customer's invoices
    const invoices = await stripe.invoices.list({
      customer: customerId,
      limit: 10
    });

    const formattedInvoices = invoices.data.map(invoice => ({
      id: invoice.id,
      amount: invoice.amount_paid,
      currency: invoice.currency,
      status: invoice.status,
      created: invoice.created,
      hostedInvoiceUrl: invoice.hosted_invoice_url,
      invoicePdf: invoice.invoice_pdf,
      description: invoice.lines.data[0]?.description || 'Subscription payment'
    }));

    res.json({ invoices: formattedInvoices });

  } catch (error) {
    console.error("Billing history error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch billing history"
    });
  }
});

// Cancel subscription
router.post("/cancel", authMiddleware, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const { subscriptionId, cancelAtPeriodEnd = true } = req.body;

    if (!subscriptionId) {
      return res.status(400).json({ error: "Subscription ID is required" });
    }

    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: cancelAtPeriodEnd
    });

    res.json({
      message: cancelAtPeriodEnd 
        ? "Subscription will be canceled at the end of the current period" 
        : "Subscription canceled immediately",
      subscription: {
        id: subscription.id,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        currentPeriodEnd: subscription.current_period_end
      }
    });

  } catch (error) {
    console.error("Cancel subscription error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to cancel subscription"
    });
  }
});

// Reactivate subscription
router.post("/reactivate", authMiddleware, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const { subscriptionId } = req.body;

    if (!subscriptionId) {
      return res.status(400).json({ error: "Subscription ID is required" });
    }

    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: false
    });

    res.json({
      message: "Subscription reactivated successfully",
      subscription: {
        id: subscription.id,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        currentPeriodEnd: subscription.current_period_end
      }
    });

  } catch (error) {
    console.error("Reactivate subscription error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to reactivate subscription"
    });
  }
});

export default router;