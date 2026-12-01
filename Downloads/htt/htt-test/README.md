# HTT — Interior Design Studio Website

A responsive, editorial-style website with inline CSS and JavaScript and an embedded logo. The contact form uses a Netlify Function to email enquiries through Gmail.

## Run locally
1. Extract the ZIP.
2. Set `GMAIL_USER`, `GMAIL_APP_PASSWORD` and `CONTACT_EMAIL` in `.env`, using `.env.example` as a reference. Use a Gmail App Password for `GMAIL_APP_PASSWORD`.
3. Install dependencies with `npm install`.
4. Run the site and function locally with `npx netlify-cli dev`.

The repository-root `netlify.toml` sets Netlify's base directory to `Downloads/htt/htt-test`; the project's `netlify.toml` configures the static site and function. For deployment, set the same three environment variables in the Netlify site's environment-variable settings.

## Included interactions
- Responsive sticky navigation and mobile slide-over menu
- Portfolio category filters and project detail modal
- Testimonial carousel
- Scroll reveal effects with reduced-motion support
- Inquiry form validation and email delivery through a Netlify Function
- Newsletter signup feedback

## Before publishing
This is a prototype. Verify the address, phone, email, domain, project details, testimonials and social links before publishing. The newsletter form still provides front-end demo feedback only. Unsplash images and Google Fonts require an internet connection.
