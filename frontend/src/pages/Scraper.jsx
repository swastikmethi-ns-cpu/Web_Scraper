import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2, Globe, ExternalLink, Copy, Check } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { scraperAPI } from '@/lib/api';

const Scraper = () => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('auto');
  const [maxPages, setMaxPages] = useState(20);
  const [maxResults, setMaxResults] = useState(10);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleScrape = async () => {
    if (!input.trim()) {
      setError('Please enter a URL or search query');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setCopied(false);

    try {
      const response = await scraperAPI.scrape({
        input: input.trim(),
        mode,
        max_pages: maxPages,
        max_results: maxResults,
        headless: true,
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Scraping failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyContent = async () => {
    if (result?.content) {
      try {
        await navigator.clipboard.writeText(result.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Web Scraper</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Scrape websites or search results with intelligent crawling
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Search className="h-5 w-5" />
                  <span>Scrape Configuration</span>
                </CardTitle>
                <CardDescription>Configure your scraping parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="input">URL or Search Query</Label>
                  <Input
                    id="input"
                    placeholder="https://example.com or search query"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                </div>

                <Tabs value={mode} onValueChange={setMode}>
                  <Label>Scraping Mode</Label>
                  <TabsList className="grid w-full grid-cols-3 mt-2">
                    <TabsTrigger value="auto">Auto</TabsTrigger>
                    <TabsTrigger value="website">Website</TabsTrigger>
                    <TabsTrigger value="search">Search</TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxPages">Max Pages</Label>
                    <Input
                      id="maxPages"
                      type="number"
                      min="1"
                      max="100"
                      value={maxPages}
                      onChange={(e) => setMaxPages(parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxResults">Max Results</Label>
                    <Input
                      id="maxResults"
                      type="number"
                      min="1"
                      max="50"
                      value={maxResults}
                      onChange={(e) => setMaxResults(parseInt(e.target.value))}
                    />
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-md"
                  >
                    {error}
                  </motion.div>
                )}

                <Button onClick={handleScrape} disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Scraping...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Start Scraping
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span>Results</span>
                </CardTitle>
                <CardDescription>Scraped content will appear here</CardDescription>
              </CardHeader>
              <CardContent>
                {result ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-4"
                  >
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-green-800 dark:text-green-300">
                          Mode Used:
                        </span>
                        <span className="text-sm text-green-700 dark:text-green-400 capitalize">
                          {result.mode_used}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-green-800 dark:text-green-300">
                          Pages Processed:
                        </span>
                        <span className="text-sm text-green-700 dark:text-green-400">
                          {result.pages_processed}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-green-800 dark:text-green-300">
                          Content Length:
                        </span>
                        <span className="text-sm text-green-700 dark:text-green-400">
                          {result.content.length.toLocaleString()} characters
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Scraped Content Preview</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyContent}
                          className="flex items-center gap-2"
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 text-green-600" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              Copy Full Content
                            </>
                          )}
                        </Button>
                      </div>
                      <Textarea
                        value={result.content.substring(0, 1000) + (result.content.length > 1000 ? '...' : '')}
                        readOnly
                        className="min-h-[300px] font-mono text-xs"
                      />
                      <p className="text-xs text-muted-foreground">
                        Showing first 1,000 characters. Click "Copy Full Content" to copy all {result.content.length.toLocaleString()} characters.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <ExternalLink className="h-12 w-12 mb-4" />
                    <p className="text-sm">No results yet. Start scraping to see content here.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Scraper;
