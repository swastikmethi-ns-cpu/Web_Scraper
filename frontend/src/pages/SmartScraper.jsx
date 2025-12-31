import { useState } from 'react';
import { motion } from 'framer-motion';
import { scraperAPI } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Loader2, Search, Globe, Sparkles, CheckCircle2 } from 'lucide-react';

export default function SmartScraper() {
  const [input, setInput] = useState('');
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || !question.trim()) {
      setError('Please provide both a URL/search query and a question');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await scraperAPI.scrapeAndQA({
        input: input.trim(),
        question: question.trim(),
        mode,
        max_pages: 20,
        max_results: 10,
        headless: true,
      });

      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to scrape and analyze content');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Smart Scraper
        </h1>
        <p className="text-muted-foreground mt-2">
          Scrape any website or search results and get instant AI-powered answers
        </p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              One-Step Scrape & Answer
            </CardTitle>
            <CardDescription>
              Enter a URL or search query, ask a question, and get instant answers from the scraped content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Tabs value={mode} onValueChange={setMode} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="auto">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Auto
                  </TabsTrigger>
                  <TabsTrigger value="website">
                    <Globe className="h-4 w-4 mr-2" />
                    Website
                  </TabsTrigger>
                  <TabsTrigger value="search">
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="auto" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="input-auto">URL or Search Query</Label>
                    <Input
                      id="input-auto"
                      placeholder="https://example.com or 'AI trends 2024'"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      disabled={loading}
                    />
                    <p className="text-sm text-muted-foreground">
                      Enter a URL to scrape a website, or keywords to search and scrape results
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="website" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="input-website">Website URL</Label>
                    <Input
                      id="input-website"
                      placeholder="https://example.com"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      disabled={loading}
                    />
                    <p className="text-sm text-muted-foreground">
                      Scrapes the website and follows internal links
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="search" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="input-search">Search Query</Label>
                    <Input
                      id="input-search"
                      placeholder="AI trends 2024"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      disabled={loading}
                    />
                    <p className="text-sm text-muted-foreground">
                      Searches the web and scrapes top results
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="space-y-2">
                <Label htmlFor="question">Your Question</Label>
                <Textarea
                  id="question"
                  placeholder="What are the main topics covered? Summarize the key points..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={loading}
                  rows={3}
                />
                <p className="text-sm text-muted-foreground">
                  Ask any question about the content that will be scraped
                </p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800"
                >
                  {error}
                </motion.div>
              )}

              <Button
                type="submit"
                disabled={loading || !input.trim() || !question.trim()}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Scraping and Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Scrape & Answer
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-green-200 bg-green-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <CheckCircle2 className="h-5 w-5" />
                Analysis Complete
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 p-4 bg-white rounded-lg border">
                <div>
                  <p className="text-sm text-muted-foreground">Mode</p>
                  <p className="font-semibold capitalize">{result.mode_used}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pages Processed</p>
                  <p className="font-semibold">{result.pages_processed}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-semibold text-green-600">Success</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Content Preview</Label>
                <div className="p-4 bg-white rounded-lg border max-h-32 overflow-y-auto">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {result.content_preview}...
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-lg">AI Answer</Label>
                <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {result.answer}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-12 space-y-4"
        >
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <div className="text-center space-y-2">
            <p className="text-lg font-semibold">Processing your request...</p>
            <p className="text-sm text-muted-foreground">
              Scraping content and generating AI-powered insights
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
