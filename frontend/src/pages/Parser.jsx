import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Loader2, Sparkles } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { scraperAPI } from '@/lib/api';

const Parser = () => {
  const [content, setContent] = useState('');
  const [parseDescription, setParseDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleParse = async () => {
    if (!content.trim() || !parseDescription.trim()) {
      setError('Please provide both content and parse description');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      const response = await scraperAPI.parse({
        content: content.trim(),
        parse_description: parseDescription.trim(),
      });
      setResult(response.data.extracted);
    } catch (err) {
      setError(err.response?.data?.detail || 'Parsing failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Content Parser</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Extract structured data from content using AI-powered parsing
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Input Content</span>
                </CardTitle>
                <CardDescription>Paste the content you want to parse</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="content">Content to Parse</Label>
                  <Textarea
                    id="content"
                    placeholder="Paste your scraped content here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[200px] font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parseDescription">What to Extract</Label>
                  <Textarea
                    id="parseDescription"
                    placeholder="Describe what information you want to extract (e.g., 'Extract all email addresses and phone numbers')"
                    value={parseDescription}
                    onChange={(e) => setParseDescription(e.target.value)}
                    className="min-h-[100px]"
                  />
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

                <Button onClick={handleParse} disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Parsing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Parse Content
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
                  <Sparkles className="h-5 w-5" />
                  <span>Extracted Data</span>
                </CardTitle>
                <CardDescription>AI-extracted information will appear here</CardDescription>
              </CardHeader>
              <CardContent>
                {result ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-2"
                  >
                    <Label>Extracted Information</Label>
                    <Textarea
                      value={result}
                      readOnly
                      className="min-h-[400px] font-mono text-sm bg-green-50 dark:bg-green-900/20"
                    />
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[400px] text-gray-400">
                    <Sparkles className="h-12 w-12 mb-4" />
                    <p className="text-sm text-center">
                      No extracted data yet. Parse content to see results here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Example Parse Descriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                    Contact Information
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-400">
                    "Extract all email addresses, phone numbers, and physical addresses"
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">
                    Product Details
                  </h4>
                  <p className="text-sm text-purple-700 dark:text-purple-400">
                    "Extract product names, prices, and descriptions"
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 dark:text-green-300 mb-2">
                    Article Metadata
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-400">
                    "Extract article titles, authors, publication dates, and summaries"
                  </p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-orange-900 dark:text-orange-300 mb-2">
                    Social Links
                  </h4>
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    "Extract all social media links and usernames"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Parser;
