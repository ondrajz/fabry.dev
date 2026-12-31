module.exports = {
  preview: process.env.BRANCH === 'tip'
    || process.env.CONTEXT === 'branch-deploy'
    || process.env.CONTEXT === 'deploy-preview'
};
