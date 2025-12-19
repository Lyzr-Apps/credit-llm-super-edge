'use client'

import { useState } from 'react'
import {
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Loader2,
  Download,
  RefreshCw,
  Trash2,
  DollarSign,
  Zap,
  Database,
  Code,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

const AGENT_ID = '69453b3ff6d93e181164e558'
const SAMPLE_INPUT = 'I need an HR chatbot that screens resumes from our database and sends interview invitations via email'

// ===========================
// TYPE DEFINITIONS
// ===========================

interface RecommendedAgent {
  agent_type: string
  role: string
  model_selection: string
}

interface CostBreakdown {
  base_agent: number
  knowledge_base_integration: number
  third_party_tool_integration: number
}

interface ManagerResponse {
  architecture_type: string
  agent_count: number
  recommended_agents: RecommendedAgent[]
  kb_needed: boolean
  tools_needed: string[]
  cost_breakdown: CostBreakdown
  total_credits: number
}

interface ArchitectureAgent {
  name: string
  role: string
  purpose: string
  model_recommendation: string
}

interface ArchitectureResponse {
  architecture_type: string
  agent_count: number
  agents: ArchitectureAgent[]
  kb_required: boolean
  kb_type: string
  tools_required: string[]
  reasoning: string
}

interface ItemizedBreakdown {
  agent_creation: {
    count: number
    cost_per_agent: number
    total: number
  }
  knowledge_base_creation: {
    count: number
    cost_per_kb: number
    total: number
  }
  tool_integration: {
    count: number
    cost_per_tool: number
    total: number
  }
  query_processing: {
    model: string
    tokens_per_query: number
    credit_rate_per_1k_tokens: number
    cost_per_query: number
  }
  kb_retrieval: {
    retrievals_per_query: number
    cost_per_retrieval: number
    cost_per_query: number
  }
  total_per_query: number
}

interface CostResponse {
  setup_costs: {
    agents: number
    kb: number
    tools: number
    total: number
  }
  per_query_cost: number
  projected_costs: {
    '100_queries': number
    '1000_queries': number
    '10000_queries': number
  }
  itemized_breakdown: ItemizedBreakdown
  total_monthly_estimate: number
  recommendations: string[]
}

interface CalculationResult {
  manager: ManagerResponse | null
  architecture: ArchitectureResponse | null
  cost: CostResponse | null
}

// ===========================
// PRICING REFERENCE DATA
// ===========================

const PRICING_DATA = [
  { category: 'Agent Creation', cost: '1 credit per agent' },
  { category: 'KB Creation', cost: '50 credits per KB' },
  { category: 'Tool Integration', cost: '5 credits per tool' },
  { category: 'GPT-4.1', cost: '3 credits per 1000 tokens' },
  { category: 'GPT-4o', cost: '2.5 credits per 1000 tokens' },
  { category: 'GPT-4o-mini', cost: '0.5 credits per 1000 tokens' },
  { category: 'Claude Opus 4', cost: '2.8 credits per 1000 tokens' },
  { category: 'Claude Sonnet 4', cost: '1.2 credits per 1000 tokens' },
  { category: 'Gemini 2.5 Pro', cost: '1.5 credits per 1000 tokens' },
]

// ===========================
// HEADER COMPONENT
// ===========================

function Header({ isDark, setIsDark }: { isDark: boolean; setIsDark: (value: boolean) => void }) {
  return (
    <header className={cn(isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200', 'border-b')}>
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(isDark ? 'bg-blue-500' : 'bg-blue-600', 'w-10 h-10 rounded-lg flex items-center justify-center')}>
            <Code className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-xl font-bold')}>Lyzr Credit Calculator</h1>
            <p className={cn(isDark ? 'text-slate-400' : 'text-slate-500', 'text-xs')}>Estimate your AI architecture costs</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsDark(!isDark)}
          className={isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'}
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
    </header>
  )
}

// ===========================
// INPUT SECTION COMPONENT
// ===========================

function InputSection({
  input,
  setInput,
  loading,
  onCalculate,
  isDark,
}: {
  input: string
  setInput: (value: string) => void
  loading: boolean
  onCalculate: () => void
  isDark: boolean
}) {
  const charCount = input.length
  const maxChars = 500
  const isOverLimit = charCount > maxChars

  return (
    <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
      <CardHeader>
        <CardTitle className={isDark ? 'text-white' : 'text-slate-900'}>Describe Your Project</CardTitle>
        <CardDescription className={isDark ? 'text-slate-400' : 'text-slate-600'}>
          Tell us about your AI architecture idea and we'll estimate the credits needed
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder={SAMPLE_INPUT}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={cn(
              isDark ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-300',
              'min-h-32 resize-none focus-visible:ring-blue-500'
            )}
            disabled={loading}
          />
          <div className="flex justify-between items-center">
            <span className={cn(isOverLimit ? 'text-red-500 font-semibold' : isDark ? 'text-slate-400' : 'text-slate-600', 'text-sm')}>
              {charCount} / {maxChars} characters
            </span>
            {isOverLimit && <Badge variant="destructive">Exceeds limit</Badge>}
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={onCalculate} disabled={loading || charCount === 0 || isOverLimit} className="bg-blue-600 hover:bg-blue-700 text-white flex-1">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Calculate Credits
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ===========================
// PRICING REFERENCE COMPONENT
// ===========================

function PricingReference({ isDark }: { isDark: boolean }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
        <CardHeader>
          <CollapsibleTrigger asChild>
            <button className="w-full flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity">
              <div className="text-left">
                <CardTitle className={isDark ? 'text-white' : 'text-slate-900'}>Pricing Reference</CardTitle>
                <CardDescription className={isDark ? 'text-slate-400' : 'text-slate-600'}>View Lyzr credit pricing for all components</CardDescription>
              </div>
              {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <div className={cn(isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200', 'border rounded-lg overflow-hidden')}>
              <Table>
                <TableHeader>
                  <TableRow className={isDark ? 'border-slate-700 hover:bg-slate-700/50' : 'border-slate-200'}>
                    <TableHead className={isDark ? 'text-slate-300' : 'text-slate-700'}>Component</TableHead>
                    <TableHead className={isDark ? 'text-slate-300' : 'text-slate-700'} align="right">
                      Cost
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PRICING_DATA.map((item, idx) => (
                    <TableRow key={idx} className={isDark ? 'border-slate-700 hover:bg-slate-700/30' : 'border-slate-200 hover:bg-slate-50'}>
                      <TableCell className={isDark ? 'text-slate-200' : 'text-slate-700'}>{item.category}</TableCell>
                      <TableCell className={isDark ? 'text-slate-300 text-right' : 'text-slate-600 text-right'}>{item.cost}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

// ===========================
// RESULTS PANEL COMPONENT
// ===========================

function ResultsPanel({
  result,
  loading,
  isDark,
  onRecalculate,
  onClear,
}: {
  result: CalculationResult | null
  loading: boolean
  isDark: boolean
  onRecalculate: () => void
  onClear: () => void
}) {
  const [expandedSections, setExpandedSections] = useState({
    architecture: true,
    components: true,
    models: true,
    costs: true,
  })

  if (!result) {
    return null
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const manager = result.manager
  const architecture = result.architecture
  const cost = result.cost

  if (loading) {
    return (
      <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
        <CardContent className="py-12 flex flex-col items-center justify-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <p className={isDark ? 'text-slate-300' : 'text-slate-600'}>Analyzing your architecture...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Architecture Section */}
      {architecture && (
        <Collapsible open={expandedSections.architecture} onOpenChange={() => toggleSection('architecture')}>
          <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
            <CardHeader>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="text-left">
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-900'}>Architecture Design</CardTitle>
                    <CardDescription className={isDark ? 'text-slate-400' : 'text-slate-600'}>Recommended system architecture</CardDescription>
                  </div>
                  {expandedSections.architecture ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </CollapsibleTrigger>
            </CardHeader>
            <CollapsibleContent>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className={cn(isDark ? 'bg-slate-800 p-4 rounded-lg border border-slate-700' : 'bg-slate-50 p-4 rounded-lg border border-slate-200')}>
                    <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Architecture Type</p>
                    <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-lg font-semibold mt-1')}>{architecture.architecture_type}</p>
                  </div>
                  <div className={cn(isDark ? 'bg-slate-800 p-4 rounded-lg border border-slate-700' : 'bg-slate-50 p-4 rounded-lg border border-slate-200')}>
                    <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Total Agents</p>
                    <Badge className="mt-2 bg-blue-600 text-white">{architecture.agent_count} agents</Badge>
                  </div>
                </div>

                <div>
                  <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Agents</h4>
                  <div className="space-y-2">
                    {architecture.agents.map((agent, idx) => (
                      <div key={idx} className={cn(isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200', 'border p-3 rounded')}>
                        <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'font-medium')}>{agent.name}</p>
                        <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>{agent.role}</p>
                        <p className={isDark ? 'text-slate-300 text-sm mt-1' : 'text-slate-700 text-sm mt-1'}>{agent.purpose}</p>
                        <Badge variant="outline" className="mt-2 text-xs">
                          {agent.model_recommendation}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {architecture.kb_required && (
                  <div>
                    <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Knowledge Base</h4>
                    <div className={cn(isDark ? 'bg-slate-800 border-slate-700 p-3 rounded border' : 'bg-slate-50 border-slate-200 p-3 rounded border')}>
                      <p className={isDark ? 'text-slate-300 text-sm' : 'text-slate-700 text-sm'}>{architecture.kb_type}</p>
                    </div>
                  </div>
                )}

                {architecture.tools_required.length > 0 && (
                  <div>
                    <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Required Tools</h4>
                    <div className="flex flex-wrap gap-2">
                      {architecture.tools_required.map((tool, idx) => (
                        <Badge key={idx} variant="secondary">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {architecture.reasoning && (
                  <div>
                    <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Reasoning</h4>
                    <p className={isDark ? 'text-slate-300 text-sm leading-relaxed' : 'text-slate-700 text-sm leading-relaxed'}>{architecture.reasoning}</p>
                  </div>
                )}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Components Breakdown */}
      {manager && (
        <Collapsible open={expandedSections.components} onOpenChange={() => toggleSection('components')}>
          <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
            <CardHeader>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="text-left">
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-900'}>Components Breakdown</CardTitle>
                    <CardDescription className={isDark ? 'text-slate-400' : 'text-slate-600'}>Itemized component counts</CardDescription>
                  </div>
                  {expandedSections.components ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </CollapsibleTrigger>
            </CardHeader>
            <CollapsibleContent>
              <CardContent>
                <div className={cn(isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200', 'border rounded-lg overflow-hidden')}>
                  <Table>
                    <TableHeader>
                      <TableRow className={isDark ? 'border-slate-700 hover:bg-slate-700/50' : 'border-slate-200'}>
                        <TableHead className={isDark ? 'text-slate-300' : 'text-slate-700'}>Component</TableHead>
                        <TableHead className={isDark ? 'text-slate-300' : 'text-slate-700'} align="right">
                          Quantity
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow className={isDark ? 'border-slate-700 hover:bg-slate-700/30' : 'border-slate-200 hover:bg-slate-50'}>
                        <TableCell className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                          <div className="flex items-center gap-2">
                            <Code className="h-4 w-4 text-blue-500" />
                            Agents
                          </div>
                        </TableCell>
                        <TableCell className={isDark ? 'text-slate-300 text-right font-semibold' : 'text-slate-600 text-right font-semibold'}>
                          {manager.agent_count}
                        </TableCell>
                      </TableRow>
                      <TableRow className={isDark ? 'border-slate-700 hover:bg-slate-700/30' : 'border-slate-200 hover:bg-slate-50'}>
                        <TableCell className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                          <div className="flex items-center gap-2">
                            <Database className="h-4 w-4 text-green-500" />
                            Knowledge Bases
                          </div>
                        </TableCell>
                        <TableCell className={isDark ? 'text-slate-300 text-right font-semibold' : 'text-slate-600 text-right font-semibold'}>
                          {manager.kb_needed ? 1 : 0}
                        </TableCell>
                      </TableRow>
                      <TableRow className={isDark ? 'border-slate-700 hover:bg-slate-700/30' : 'border-slate-200 hover:bg-slate-50'}>
                        <TableCell className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-yellow-500" />
                            Tools
                          </div>
                        </TableCell>
                        <TableCell className={isDark ? 'text-slate-300 text-right font-semibold' : 'text-slate-600 text-right font-semibold'}>
                          {manager.tools_needed.length}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Model Usage */}
      {cost && (
        <Collapsible open={expandedSections.models} onOpenChange={() => toggleSection('models')}>
          <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
            <CardHeader>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="text-left">
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-900'}>Model & Token Usage</CardTitle>
                    <CardDescription className={isDark ? 'text-slate-400' : 'text-slate-600'}>Query processing breakdown</CardDescription>
                  </div>
                  {expandedSections.models ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </CollapsibleTrigger>
            </CardHeader>
            <CollapsibleContent>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className={cn(isDark ? 'bg-slate-800 p-4 rounded-lg border border-slate-700' : 'bg-slate-50 p-4 rounded-lg border border-slate-200')}>
                    <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Model</p>
                    <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-lg font-semibold mt-1')}>{cost.itemized_breakdown.query_processing.model}</p>
                  </div>
                  <div className={cn(isDark ? 'bg-slate-800 p-4 rounded-lg border border-slate-700' : 'bg-slate-50 p-4 rounded-lg border border-slate-200')}>
                    <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Tokens per Query</p>
                    <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-lg font-semibold mt-1')}>{cost.itemized_breakdown.query_processing.tokens_per_query.toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Cost per Query</h4>
                  <div className={cn(isDark ? 'bg-slate-800 border-slate-700 p-3 rounded border' : 'bg-slate-50 border-slate-200 p-3 rounded border')}>
                    <p className={isDark ? 'text-slate-300 text-sm mb-2' : 'text-slate-700 text-sm mb-2'}>Model: {cost.itemized_breakdown.query_processing.cost_per_query} credits</p>
                    <p className={isDark ? 'text-slate-300 text-sm' : 'text-slate-700 text-sm'}>KB Retrieval: {cost.itemized_breakdown.kb_retrieval.cost_per_query} credits</p>
                    <Separator className={isDark ? 'bg-slate-700 my-2' : 'bg-slate-300 my-2'} />
                    <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'font-semibold')}>Total: {cost.itemized_breakdown.total_per_query} credits/query</p>
                  </div>
                </div>

                <div>
                  <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Projected Usage Costs</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <div className={cn(isDark ? 'bg-slate-800 p-2 rounded border border-slate-700' : 'bg-slate-50 p-2 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-xs' : 'text-slate-600 text-xs'}>100 queries</p>
                      <p className={cn(isDark ? 'text-blue-400' : 'text-blue-600', 'font-semibold text-sm mt-1')}>{cost.projected_costs['100_queries']} credits</p>
                    </div>
                    <div className={cn(isDark ? 'bg-slate-800 p-2 rounded border border-slate-700' : 'bg-slate-50 p-2 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-xs' : 'text-slate-600 text-xs'}>1K queries</p>
                      <p className={cn(isDark ? 'text-blue-400' : 'text-blue-600', 'font-semibold text-sm mt-1')}>{cost.projected_costs['1000_queries']} credits</p>
                    </div>
                    <div className={cn(isDark ? 'bg-slate-800 p-2 rounded border border-slate-700' : 'bg-slate-50 p-2 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-xs' : 'text-slate-600 text-xs'}>10K queries</p>
                      <p className={cn(isDark ? 'text-blue-400' : 'text-blue-600', 'font-semibold text-sm mt-1')}>{cost.projected_costs['10000_queries']} credits</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Cost Summary */}
      {cost && (
        <Collapsible open={expandedSections.costs} onOpenChange={() => toggleSection('costs')}>
          <Card className={cn(isDark ? 'bg-slate-900 border-slate-800' : 'bg-white', 'shadow-lg')}>
            <CardHeader>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="text-left">
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-900'}>Cost Summary</CardTitle>
                    <CardDescription className={isDark ? 'text-slate-400' : 'text-slate-600'}>Total setup and operational costs</CardDescription>
                  </div>
                  {expandedSections.costs ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </CollapsibleTrigger>
            </CardHeader>
            <CollapsibleContent>
              <CardContent className="space-y-4">
                <div>
                  <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Setup Costs</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className={cn(isDark ? 'bg-slate-800 p-3 rounded border border-slate-700' : 'bg-slate-50 p-3 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Agents</p>
                      <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-lg font-semibold mt-1')}>{cost.itemized_breakdown.agent_creation.total} credits</p>
                    </div>
                    <div className={cn(isDark ? 'bg-slate-800 p-3 rounded border border-slate-700' : 'bg-slate-50 p-3 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Knowledge Base</p>
                      <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-lg font-semibold mt-1')}>{cost.itemized_breakdown.knowledge_base_creation.total} credits</p>
                    </div>
                    <div className={cn(isDark ? 'bg-slate-800 p-3 rounded border border-slate-700' : 'bg-slate-50 p-3 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Tools</p>
                      <p className={cn(isDark ? 'text-white' : 'text-slate-900', 'text-lg font-semibold mt-1')}>{cost.itemized_breakdown.tool_integration.total} credits</p>
                    </div>
                    <div className={cn(isDark ? 'bg-slate-800 p-3 rounded border border-slate-700' : 'bg-slate-50 p-3 rounded border border-slate-200')}>
                      <p className={isDark ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}>Total Setup</p>
                      <p className={cn(isDark ? 'text-blue-400' : 'text-blue-600', 'text-lg font-semibold mt-1')}>{cost.setup_costs.total} credits</p>
                    </div>
                  </div>
                </div>

                <Separator className={isDark ? 'bg-slate-700' : 'bg-slate-300'} />

                <div className={cn(isDark ? 'bg-gradient-to-br from-blue-900/40 to-blue-800/40 border-blue-700/50' : 'bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200', 'border rounded-lg p-6')}>
                  <p className={isDark ? 'text-slate-300 text-sm' : 'text-slate-700 text-sm'}>Monthly Estimate (1000 queries)</p>
                  <div className="flex items-baseline gap-2 mt-2">
                    <DollarSign className={isDark ? 'text-blue-400' : 'text-blue-600'} size={32} />
                    <span className={cn(isDark ? 'text-blue-400' : 'text-blue-600', 'text-4xl font-bold')}>{(cost.total_monthly_estimate / 100).toFixed(2)}</span>
                  </div>
                  <p className={isDark ? 'text-slate-400 text-xs mt-2' : 'text-slate-600 text-xs mt-2'}>{cost.total_monthly_estimate} credits for 1000 queries</p>
                </div>

                {cost.recommendations.length > 0 && (
                  <div>
                    <h4 className={cn(isDark ? 'text-slate-200' : 'text-slate-900', 'font-semibold mb-2')}>Recommendations</h4>
                    <ul className="space-y-2">
                      {cost.recommendations.map((rec, idx) => (
                        <li key={idx} className={cn(isDark ? 'text-slate-300 text-sm' : 'text-slate-700 text-sm', 'flex gap-2')}>
                          <span className="text-blue-500 mt-1">•</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button onClick={onRecalculate} variant="outline" className={cn(isDark ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-50')}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Recalculate
        </Button>
        <Button onClick={onClear} variant="outline" className={cn(isDark ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-50')}>
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button disabled className={cn(isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-200 text-slate-500')}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>
    </div>
  )
}

// ===========================
// MAIN PAGE COMPONENT
// ===========================

export default function HomePage() {
  const [isDark, setIsDark] = useState(true)
  const [input, setInput] = useState(SAMPLE_INPUT)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = async () => {
    if (!input.trim() || input.length > 500) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          message: input,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        const response_data = data.response

        setResult({
          manager: response_data.manager_response || response_data,
          architecture: response_data.architecture_response || null,
          cost: response_data.cost_response || null,
        })
      } else {
        setError(data.error || 'Failed to calculate credits')
      }
    } catch (err) {
      setError('Network error. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleRecalculate = () => {
    handleCalculate()
  }

  const handleClear = () => {
    setInput('')
    setResult(null)
    setError(null)
  }

  return (
    <div className={cn(isDark ? 'bg-slate-950 text-slate-50' : 'bg-white text-slate-900', 'min-h-screen transition-colors')}>
      <Header isDark={isDark} setIsDark={setIsDark} />

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="space-y-6">
          {/* Input Section */}
          <InputSection input={input} setInput={setInput} loading={loading} onCalculate={handleCalculate} isDark={isDark} />

          {/* Pricing Reference */}
          <PricingReference isDark={isDark} />

          {/* Error State */}
          {error && (
            <Card className={cn(isDark ? 'bg-red-900/20 border-red-800/50' : 'bg-red-50 border-red-200', 'border')}>
              <CardContent className="pt-6">
                <p className={isDark ? 'text-red-300' : 'text-red-700'}>{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Results Panel */}
          <ResultsPanel result={result} loading={loading} isDark={isDark} onRecalculate={handleRecalculate} onClear={handleClear} />
        </div>
      </main>
    </div>
  )
}
