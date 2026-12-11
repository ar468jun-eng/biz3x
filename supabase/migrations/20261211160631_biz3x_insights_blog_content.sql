create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 8 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  excerpt text not null check (length(btrim(excerpt)) between 20 and 320),
  content text not null check (length(btrim(content)) >= 80),
  category text not null check (length(btrim(category)) between 2 and 60),
  cover_image_url text,
  author_name text not null default 'Biz3X Editorial',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  related_services text[] not null default '{}',
  related_case_studies text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_published_idx
  on public.blog_posts (published_at desc)
  where status = 'published';
create index if not exists blog_posts_category_idx
  on public.blog_posts (category, published_at desc);

alter table public.blog_posts enable row level security;

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

create policy "Published blog posts are publicly readable"
  on public.blog_posts for select
  to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

create policy "Biz3X admins can manage blog posts"
  on public.blog_posts for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );

insert into public.blog_posts
(title, slug, excerpt, content, category, cover_image_url, author_name, status, published_at, seo_title, seo_description, related_services)
values
(
'A Practical Guide to Outsourcing Back-Office Work for Small Businesses',
'outsourcing-back-office-work-small-business',
'Understand which recurring administrative tasks can be outsourced, how to define a workable scope and what to keep under your own control.',
'## Start with the work that repeats

Small businesses often carry a long list of recurring administrative tasks: entering supplier invoices, updating product records, organizing documents, following up on routine enquiries and preparing weekly reports. Each task may be manageable on its own, but together they can take attention away from customers and core operations.

Outsourcing can help when the work is repeatable, clearly defined and supported by reliable source information. It is not a shortcut for handing over every business decision.

## Choose a sensible starting point

Begin by listing the tasks that happen every day or week. Note how often each task occurs, how long it takes, which systems are involved and what a completed task looks like. A useful first scope might include invoice data entry, spreadsheet cleanup, catalogue updates or inbox triage.

## Define responsibilities before work begins

Agree who supplies the source information, who approves changes, how exceptions are escalated and how progress is reported. Keep payment authorization, sensitive approvals and legally binding decisions with your designated team unless a separate, appropriate arrangement is documented.

## Measure the service by agreed outputs

A practical service review can look at completed task volumes, outstanding exceptions, data-quality checks, turnaround times and recurring issues. Set realistic targets based on the actual workload and the quality of the inputs.

## Build the relationship in stages

Start with a defined set of tasks, review the process and expand only when the workflow is stable. A written scope should explain deliverables, access permissions, communication, service hours, fees and any third-party costs.

Biz3X provides remote back-office and operational support with a scope agreed around each business. If you are considering outsourcing, tell us which tasks are taking the most time and we can discuss a practical starting point.',
'Business Operations',
'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=85',
'Biz3X Editorial','published',now(),
'Outsourcing Back-Office Work for Small Businesses | Biz3X',
'Learn how small businesses can outsource recurring admin work with clear responsibilities, measurable outputs and sensible controls.',
array['Invoice Processing & Accounts Administration','Virtual Assistant & Back-Office Support','Data Management & Reporting']
),
(
'Local SEO Foundations Every Small Business Should Review',
'local-seo-foundations-small-business',
'A practical checklist for keeping business information consistent, improving service-page relevance and making it easier for nearby customers to understand what you offer.',
'## Make your business information consistent

Start with the essentials: business name, address or service area, phone number, opening hours, website and the services you actually provide. Keep these details accurate wherever customers may find your business. If you operate remotely or serve customers across regions, explain your service area clearly rather than implying a local office you do not have.

## Give each important service a useful page

A service page should explain who the service is for, what is included, how the work is delivered and how a customer can take the next step. Avoid pages that repeat the same generic wording with only a city name changed.

## Write for customer questions

Use language customers naturally use when describing their needs. Explain the process, limitations, likely next steps and common questions. Useful content is more durable than pages written only to repeat keywords.

## Keep technical basics in order

Review page titles, meta descriptions, heading structure, mobile usability, page speed, internal links and indexability. Add structured data only when it accurately describes the visible page content.

## Review performance without promising rankings

Search visibility depends on competition, location, website quality, platform systems and many other factors. Track available indicators such as search impressions, clicks, enquiry quality and the pages customers visit. Use the data to decide what to improve next.

Biz3X helps businesses strengthen their website content, local-search information and digital presence through an agreed scope of work.',
'Digital Marketing',
'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=85',
'Biz3X Editorial','published',now(),
'Local SEO Foundations for Small Businesses | Biz3X',
'Review practical local SEO foundations including accurate business details, useful service pages, technical basics and performance measurement.',
array['Digital Marketing & SEO','Website & Software Solutions']
),
(
'Restaurant Delivery Platforms: A Practical Menu Consistency Checklist',
'restaurant-delivery-platform-menu-consistency',
'Menu details, modifiers, pricing, photos and store hours can drift across delivery channels. Use a repeatable review process to keep customer-facing information aligned.',
'## Treat the approved menu as the source of truth

Maintain one approved reference for item names, descriptions, sizes, modifiers, dietary notes, prices and availability. Identify who can approve changes and how updates are recorded.

## Review each platform systematically

For every delivery channel in scope, check the store name, address, hours, item availability, categories, modifiers, images and current approved pricing. A checklist helps reduce missed updates when several platforms are involved.

## Plan for exceptions

Out-of-stock items, temporary closures, sold-out modifiers and menu changes need a clear communication path. Agree who confirms the change and who is permitted to publish it. Do not let an outsourced administrator make unapproved price or refund decisions.

## Keep platform access controlled

Use named staff access where the platform supports it, enable appropriate security controls and remove access when it is no longer required. The restaurant should retain ownership of merchant accounts and payment settings.

## Review the workflow regularly

A weekly or monthly review can compare the approved menu with the live listings and record unresolved differences. The frequency should reflect how often the menu changes and the number of channels being managed.

Biz3X can support remote menu and online platform administration for restaurants, subject to merchant eligibility, client authorization and each platform’s rules. We agree the platforms, update volumes and responsibilities before work starts.',
'Restaurant Operations',
'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=85',
'Biz3X Editorial','published',now(),
'Restaurant Delivery Menu Management Checklist | Biz3X',
'A practical checklist for maintaining restaurant menus, modifiers, prices, photos, availability and store details across delivery platforms.',
array['Online Platform Management','E-Commerce & Order Processing Support']
),
(
'E-commerce Product Listings: Build a Catalogue Customers Can Understand',
'ecommerce-product-listing-catalogue-checklist',
'Improve product catalogue consistency with clear titles, useful descriptions, complete attributes, accurate variants and an agreed update process.',
'## Start with clean product data

Create a reliable product record for each item. Include the correct SKU or identifier, title, brand, category, key specifications, variants, dimensions and other attributes required by the sales channel.

## Write clear, useful titles and descriptions

A title should help customers identify the product without unnecessary repetition. Descriptions should explain the product’s relevant features, intended use, compatibility and important limitations. Avoid claims that cannot be verified.

## Keep variants and images aligned

Check that sizes, colours, pack quantities and other variants match the correct images and attributes. Use clear, current images that represent the product accurately and follow the marketplace’s image requirements.

## Control changes to price and availability

Use an approved source for pricing and stock information. Record who requested and approved changes, and confirm that updates have appeared correctly on the relevant storefront or marketplace.

## Monitor listing quality over time

A simple catalogue review can flag missing attributes, duplicate products, outdated images, inconsistent categories and unavailable items. Prioritize the issues that affect customer understanding or order accuracy.

Biz3X supports product data cleanup, listing creation and routine catalogue administration for online stores and marketplaces. The scope is agreed around your platforms, catalogue size and approval workflow.',
'E-commerce',
'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=85',
'Biz3X Editorial','published',now(),
'E-commerce Product Listing and Catalogue Checklist | Biz3X',
'Learn practical ways to improve e-commerce product titles, descriptions, variants, images, catalogue accuracy and listing maintenance.',
array['E-Commerce & Order Processing Support','Inventory & Product Management','Online Platform Management']
);
