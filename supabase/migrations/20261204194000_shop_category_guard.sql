-- Rejeita também uma categoria nula ao remover equipamento.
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
  IF p_category IS NULL OR p_category NOT IN ('avatar', 'moldura', 'titulo') THEN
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

REVOKE ALL ON FUNCTION public.unequip_category(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.unequip_category(text) TO authenticated;
