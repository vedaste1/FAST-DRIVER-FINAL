<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Admin access comes from the user_roles table (has_role); the owner's email is auto-granted admin by a signup trigger — never store roles on profiles.
- Data access uses the browser client with RLS; bookings allow anonymous insert only, admin-only read.
- Public reviews use the bounded get_public_reviews projection; full review rows stay admin-only to protect linked booking identifiers.
