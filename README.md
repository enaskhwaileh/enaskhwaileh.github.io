# Enas Khwaileh — personal website

[Visit the website](https://www.enaskhwaileh.com/) · [Visit the blog](https://www.enaskhwaileh.com/blog/)

## Publish a blog entry

1. Open [blog/posts](https://github.com/enaskhwaileh/enaskhwaileh.github.io/tree/main/blog/posts) while signed into GitHub.
2. Select **Add file → Create new file**. Use a filename in the format `YYYY-MM-DD-short-title.md`, for example `2027-01-02-my-first-entry.md`.
3. Start with `# Your title`, then leave a blank line and write the post. Use ordinary [Markdown](https://guides.github.com/features/mastering-markdown/) for headings, lists, links and emphasis.
4. Preview the Markdown, then select **Commit changes** to the main branch. GitHub Actions will automatically build and publish the article, add it to the latest entries list and update the RSS feed and sitemap. Check [Actions](https://github.com/enaskhwaileh/enaskhwaileh.github.io/actions) for the deployment status.

Example file:

```markdown
# My first entry

Write your thoughts here.

## What I learned today

Write the next paragraph here.
```

All files committed to this public repository are public. Keep personal drafts in a private notes app until you are ready to publish. To revise a published article, edit its Markdown file and commit the change. Keep the filename unchanged to preserve its URL.

For images, upload them to `assets/img/blog/` and reference the published path, for example `![Description of image](/assets/img/blog/photo.jpg)`.

## Local development

Requires Python 3 and Pandoc. Run `python3 scripts/build_blog.py` from the repository root, then serve `_site` with `python3 -m http.server 8000 --directory _site`. The output is generated; edit the Markdown source or the shared templates, not the generated files.
