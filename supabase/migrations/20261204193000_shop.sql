-- Catálogo, inventário e equipamentos da loja.
CREATE TABLE public.shop_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_key text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('avatar', 'moldura', 'titulo')),
  name text NOT NULL,
  description text,
  price integer NOT NULL CHECK (price >= 0),
  asset text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE public.user_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.shop_items(id),
  price_paid integer NOT NULL CHECK (price_paid >= 0),
  purchased_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);

CREATE TABLE public.user_equipped (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  avatar_item_id uuid REFERENCES public.shop_items(id),
  frame_item_id uuid REFERENCES public.shop_items(id),
  title_item_id uuid REFERENCES public.shop_items(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX shop_items_category_sort_order_idx
  ON public.shop_items (category, sort_order);
CREATE INDEX user_items_user_purchased_at_idx
  ON public.user_items (user_id, purchased_at DESC);
CREATE INDEX user_items_item_id_idx ON public.user_items (item_id);
CREATE INDEX user_equipped_avatar_item_id_idx ON public.user_equipped (avatar_item_id);
CREATE INDEX user_equipped_frame_item_id_idx ON public.user_equipped (frame_item_id);
CREATE INDEX user_equipped_title_item_id_idx ON public.user_equipped (title_item_id);

-- Itens iniciais. A ordem segue a lista da feature.
INSERT INTO public.shop_items
  (item_key, category, name, description, price, asset, sort_order)
VALUES
  ('avatar.estudante', 'avatar', 'Estudante', NULL, 0, '🎓', 10),
  ('avatar.livro', 'avatar', 'Leitor', NULL, 20, '📚', 20),
  ('avatar.foguete', 'avatar', 'Foguete', NULL, 40, '🚀', 30),
  ('avatar.coruja', 'avatar', 'Coruja', NULL, 60, '🦉', 40),
  ('avatar.raio', 'avatar', 'Energia', NULL, 80, '⚡', 50),
  ('moldura.simples', 'moldura', 'Simples', NULL, 0, 'simples', 10),
  ('moldura.dupla', 'moldura', 'Dupla', NULL, 30, 'dupla', 20),
  ('moldura.tracejada', 'moldura', 'Tracejada', NULL, 30, 'tracejada', 30),
  ('moldura.destaque', 'moldura', 'Destaque', NULL, 70, 'destaque', 40),
  ('titulo.iniciante', 'titulo', 'Iniciante', NULL, 0, 'Iniciante', 10),
  ('titulo.focado', 'titulo', 'Focado', NULL, 25, 'Focado', 20),
  ('titulo.organizado', 'titulo', 'Organizado', NULL, 50, 'Organizado', 30),
  ('titulo.constante', 'titulo', 'Constante', NULL, 80, 'Constante', 40),
  ('titulo.mestre', 'titulo', 'Mestre da Matriz', NULL, 120, 'Mestre da Matriz', 50);

ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_equipped ENABLE ROW LEVEL SECURITY;

CREATE POLICY shop_items_authenticated_select
  ON public.shop_items FOR SELECT TO authenticated USING (true);
CREATE POLICY user_items_owner_select
  ON public.user_items FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY user_equipped_owner_select
  ON public.user_equipped FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

REVOKE ALL ON TABLE public.shop_items, public.user_items, public.user_equipped
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.shop_items, public.user_items, public.user_equipped
  TO authenticated;

-- Compra e saldo são serializados pela linha de recompensas do usuário.
CREATE OR REPLACE FUNCTION public.purchase_item(p_item_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_item public.shop_items%ROWTYPE;
  v_balance integer;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN 'not_authenticated';
  END IF;

  SELECT * INTO v_item
  FROM public.shop_items
  WHERE id = p_item_id AND is_active = true;
  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;

  INSERT INTO public.user_rewards (user_id, total_xp, coins)
  VALUES (v_user_id, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT coins INTO v_balance
  FROM public.user_rewards
  WHERE user_id = v_user_id
  FOR UPDATE;

  IF EXISTS (
    SELECT 1 FROM public.user_items
    WHERE user_id = v_user_id AND item_id = p_item_id
  ) THEN
    RETURN 'already_owned';
  END IF;

  IF v_balance < v_item.price THEN
    RETURN 'insufficient_funds';
  END IF;

  INSERT INTO public.user_items (user_id, item_id, price_paid)
  VALUES (v_user_id, p_item_id, v_item.price);

  IF v_item.price > 0 THEN
    UPDATE public.user_rewards
    SET coins = coins - v_item.price, updated_at = now()
    WHERE user_id = v_user_id AND coins >= v_item.price;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Saldo de moedas inconsistente.';
    END IF;
  END IF;

  RETURN 'ok';
END;
$$;

CREATE OR REPLACE FUNCTION public.equip_item(p_item_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_category text;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN 'not_authenticated';
  END IF;

  SELECT item.category INTO v_category
  FROM public.user_items AS owned
  JOIN public.shop_items AS item ON item.id = owned.item_id
  WHERE owned.user_id = v_user_id AND owned.item_id = p_item_id;
  IF NOT FOUND THEN
    RETURN 'not_owned';
  END IF;

  IF v_category = 'avatar' THEN
    INSERT INTO public.user_equipped (user_id, avatar_item_id)
    VALUES (v_user_id, p_item_id)
    ON CONFLICT (user_id) DO UPDATE
      SET avatar_item_id = EXCLUDED.avatar_item_id, updated_at = now();
  ELSIF v_category = 'moldura' THEN
    INSERT INTO public.user_equipped (user_id, frame_item_id)
    VALUES (v_user_id, p_item_id)
    ON CONFLICT (user_id) DO UPDATE
      SET frame_item_id = EXCLUDED.frame_item_id, updated_at = now();
  ELSIF v_category = 'titulo' THEN
    INSERT INTO public.user_equipped (user_id, title_item_id)
    VALUES (v_user_id, p_item_id)
    ON CONFLICT (user_id) DO UPDATE
      SET title_item_id = EXCLUDED.title_item_id, updated_at = now();
  ELSE
    RETURN 'not_found';
  END IF;

  RETURN 'ok';
END;
$$;

CREATE OR REPLACE FUNCTION public.unequip_category(p_category text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN 'not_authenticated';
  END IF;
  IF p_category NOT IN ('avatar', 'moldura', 'titulo') THEN
    RETURN 'invalid_category';
  END IF;

  IF p_category = 'avatar' THEN
    INSERT INTO public.user_equipped (user_id, avatar_item_id)
    VALUES (v_user_id, NULL)
    ON CONFLICT (user_id) DO UPDATE
      SET avatar_item_id = NULL, updated_at = now();
  ELSIF p_category = 'moldura' THEN
    INSERT INTO public.user_equipped (user_id, frame_item_id)
    VALUES (v_user_id, NULL)
    ON CONFLICT (user_id) DO UPDATE
      SET frame_item_id = NULL, updated_at = now();
  ELSE
    INSERT INTO public.user_equipped (user_id, title_item_id)
    VALUES (v_user_id, NULL)
    ON CONFLICT (user_id) DO UPDATE
      SET title_item_id = NULL, updated_at = now();
  END IF;

  RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.purchase_item(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.equip_item(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.unequip_category(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_item(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.equip_item(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unequip_category(text) TO authenticated;
