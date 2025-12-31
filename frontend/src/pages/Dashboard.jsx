import { motion } from 'framer-motion';
import { Search, FileText, MessageSquare, History, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Dashboard = () => {
  const features = [
    {
      title: 'Web Scraper',
      description: 'Scrape websites or search results with intelligent crawling',
      icon: Search,
      link: '/scraper',
      color: 'bg-blue-500',
    },
    {
      title: 'Content Parser',
      description: 'Extract structured data from scraped content using AI',
      icon: FileText,
      link: '/parser',
      color: 'bg-green-500',
    },
    {
      title: 'Q&A System',
      description: 'Ask questions about your scraped content',
      icon: MessageSquare,
      link: '/qa',
      color: 'bg-purple-500',
    },
    {
      title: 'History',
      description: 'View your scraping history and past results',
      icon: History,
      link: '/history',
      color: 'bg-orange-500',
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome to AI Web Scraper
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Powerful web scraping and content analysis powered by artificial intelligence
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={feature.link}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                    <CardHeader>
                      <div className="flex items-center space-x-4">
                        <div className={`${feature.color} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {feature.title}
                          </CardTitle>
                          <CardDescription>{feature.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Getting Started</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Start Scraping</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Go to the Scraper page and enter a URL or search query to begin scraping content
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Parse Content</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Use the Parser to extract specific information from your scraped content
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Ask Questions</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Use the Q&A system to ask questions about your scraped content and get AI-powered answers
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Dashboard;
