const grokService = require('./grokService');
const keywordService = require('./keywordService');
const Post = require('../models/Post');
const slugify = require('slugify');
const logger = require('../utils/logger');

/**
 * Ensures basic quality check for generated content
 */
const qualityCheck = (contentHtml) => {
  if (!contentHtml) return false;
  // Check min word count
  const words = contentHtml.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  if (words < 150) {
    logger.warn('Quality check failed: Content too short.');
    return false;
  }
  return true;
};

/**
 * Injects internal related links into post
 */
const injectInternalLinks = async (contentHtml, category, team1, team2) => {
  const relatedPosts = await Post.find({
    status: 'published',
    category,
    $or: [
      { tags: { $regex: new RegExp(team1, 'i') } },
      { tags: { $regex: new RegExp(team2, 'i') } }
    ]
  }).limit(3);

  if (relatedPosts.length > 0) {
    let linkHtml = '<h3>Related Articles</h3><ul>';
    relatedPosts.forEach(post => {
      linkHtml += `<li><a href="/post/${post.slug}">${post.title}</a></li>`;
    });
    linkHtml += '</ul>';
    
    // Append at the end (could be injected smarter)
    return contentHtml + linkHtml;
  }

  return contentHtml;
};

/**
 * Generates and saves content for a single match
 */
const generateContentForMatch = async (match) => {
  logger.info(`Starting generation pipeline for ${match.team1} vs ${match.team2}`);
  
  try {
    // 1. Generate & Store Keywords for all categories
    const categoriesToGenerate = ['prediction', 'dream11', 'pitch-report'];
    const keywordsByCategory = await keywordService.generateAndStoreKeywords(match.team1, match.team2, match.season);
    
    for (const category of categoriesToGenerate) {
      const categoryKeywords = keywordsByCategory[category];
      
      // 2. Generate article using Grok
      logger.info(`Generating ${category} content for ${match.team1} vs ${match.team2}`);
      const generated = await grokService.generateBlogContent({ ...match, category }, categoryKeywords);
      let { title, contentHtml } = generated;

      // Quality control check
      if (!qualityCheck(contentHtml)) {
        logger.error(`Skipping post for ${category} due to poor quality.`);
        continue;
      }

      // Add related posts links
      contentHtml = await injectInternalLinks(contentHtml, category, match.team1, match.team2);
      
      const generatedSlug = slugify(title, { lower: true, strict: true }) + '-' + category;

      // 3. Duplicate check using slug or title
      const existingPost = await Post.findOne({
        $or: [{ title }, { slug: generatedSlug }]
      });

      if (existingPost) {
        logger.info(`Post already exists for title: "${title}". Skipping.`);
        continue;
      }

      // 4. Save to DB
      const newPost = new Post({
        title,
        slug: generatedSlug,
        content: contentHtml,
        category,
        tags: [...new Set([match.team1, match.team2, category, 'IPL', match.season, ...categoryKeywords])],
        status: 'published' // Auto-publish for now, could be 'draft'
      });

      await newPost.save();
      // Increase keyword usage
      await keywordService.incrementKeywordUsage(categoryKeywords);

      logger.info(`Successfully generated and saved post: "${title}"`);
    }
    
    logger.info('Match processing completed successfully.');
  } catch (error) {
    logger.error(`Error in generation pipeline: ${error.stack}`);
    throw error;
  }
};

module.exports = {
  generateContentForMatch,
};
