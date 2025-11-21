module.exports = {
  devServer: {
    proxy: {
      '^/member': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
}
