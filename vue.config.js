module.exports = {
  chainWebpack: (config) => {
    config.plugin('html').tap((args) => {
      args[0].title = 'Train User';
      return args;
    });
  },
  devServer: {
    proxy: {
      '^/member': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '^/business': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
}
