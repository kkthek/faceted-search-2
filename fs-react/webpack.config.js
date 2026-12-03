const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');

module.exports = {
    entry: './src/index.tsx',
    module: {
        rules: [
            {
                test: /\.(tsx|ts)$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                },
            },
        ],
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: './public/index.html',
            filename: './index.html',
        }),
    ],
    resolve: {
        extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        alias: {
            '@mui/styled-engine': '@mui/styled-engine-sc',
            app: path.resolve(__dirname, 'src'),
        },
    },
  devServer: {
    port: 9000,
    proxy: [
      {
        context: ['/documents'],
        target: 'http://localhost/mediawiki/dev/rest.php/FacetedSearch2/v1/proxy',
        changeOrigin: true,
      },
      {
        context: ['/facets'],
        target: 'http://localhost/mediawiki/dev/rest.php/FacetedSearch2/v1/proxy',
        changeOrigin: true,
      },
      {
        context: ['/document-by-id'],
        target: 'http://localhost/mediawiki/dev/rest.php/FacetedSearch2/v1/proxy',
        changeOrigin: true,
      },
      {
        context: ['/category-tree'],
        target: 'http://localhost/mediawiki/dev/rest.php/FacetedSearch2/v1/proxy',
        changeOrigin: true,
      },
      {
        context: ['/settings'],
        target: 'http://localhost/mediawiki/dev/rest.php/FacetedSearch2/v1',
        changeOrigin: true,
      },
      {
        context: ['/sample-group-hierarchy'],
        target: 'http://localhost/mediawiki/dev/rest.php',
        changeOrigin: true,
      },
      {
        context: ['/api.php'],
        target: 'http://localhost/mediawiki/dev',
        changeOrigin: true,
      },
      {
         context: ['/export-as-csv'],
         target: 'http://localhost/mediawiki/dev/rest.php/FacetedSearch2/v1/proxy',
         changeOrigin: true,
      },
    ],
  }
};