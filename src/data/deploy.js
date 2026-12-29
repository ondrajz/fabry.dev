module.exports = {
  preview: process.env.BRANCH === 'ondrej/tip'
    || process.env.CONTEXT === 'branch-deploy'
    || process.env.CONTEXT === 'deploy-preview'
};
