const CleanCSS = require('clean-css');
const syntaxHighlightPlugin = require('@11ty/eleventy-plugin-syntaxhighlight');

module.exports = function (eleventyConfig) {
  eleventyConfig.addFilter('cssmin', (code) => new CleanCSS().minify(code).styles);
  eleventyConfig.addPlugin(syntaxHighlightPlugin, {
    templateFormats: ['md', 'njk']
  });
  eleventyConfig.addPassthroughCopy('src/images');
  eleventyConfig.addPassthroughCopy('src/assets');

  return {
    dir: {
      input: 'src',
      output: 'dist',
      data: 'data'
    }
  };
};
