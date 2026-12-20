"use client";

import { useState, type FormEvent } from "react";
import { Button, Card, Input, Section, Container } from "@/components";
import { useAuth } from "@/features/auth/context/auth-provider";
import { assistantApi, getProductsByIds } from "@/services";
import type { Product } from "@/types";
import { ProductCard } from "@/features/catalog/components/product-card";

export function GroceryAssistant() {
  const { user } = useAuth();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setAnswer("");
    setProducts([]);

    if (!user || user.role !== "customer") {
      setError("Sign in with a customer account to use grocery recommendations.");
      return;
    }

    setIsLoading(true);
    try {
      const reply = await assistantApi.recommend(question.trim());
      setAnswer(reply.message);
      setProducts(await getProductsByIds(reply.recommendedProductIds));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The grocery assistant is unavailable.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Section spacing="md" className="border-t border-border/70 bg-surface-muted/35">
      <Container className="space-y-5">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-semibold text-primary-ink">QuickBasket assistant</p>
          <h2 className="font-display text-2xl font-bold text-ink">Need a grocery idea?</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Ask for meal planning or product suggestions. Recommendations use the live catalogue; unavailable products are not shown.
          </p>
        </div>
        <Card variant="elevated" className="space-y-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              label="Your grocery question"
              placeholder="What can I cook with rice, lentils, and seasonal vegetables?"
              minLength={2}
              maxLength={1000}
              required
            />
            <Button type="submit" disabled={isLoading || !question.trim()} className="sm:mt-7">
              {isLoading ? "Thinking..." : "Ask"}
            </Button>
          </form>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          {answer && <p role="status" className="rounded-xl bg-surface-muted p-4 text-sm leading-relaxed text-ink">{answer}</p>}
          {products.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </Card>
      </Container>
    </Section>
  );
}
