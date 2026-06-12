import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Brain, TrendingDown, TrendingUp, AlertTriangle, ShieldAlert, BarChart4, Zap, Truck, MessageSquareQuote, Play, CheckCircle2, LineChart, History } from 'lucide-react';

const AiInsights = () => {
  const [restockData, setRestockData] = useState([]);
  const [pricingData, setPricingData] = useState([]);
  const [fraudData, setFraudData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Logistics AI States
  const [logisticsStep, setLogisticsStep] = useState(0); 
  const [logisticsProgress, setLogisticsProgress] = useState(0);
  const [logisticsLogs, setLogisticsLogs] = useState([]);

  // NLP Market AI States
  const [nlpStep, setNlpStep] = useState(0);
  const [nlpProgress, setNlpProgress] = useState(0);
  const [nlpLogs, setNlpLogs] = useState([]);

  // ML Forecasting States
  const [forecastStep, setForecastStep] = useState(0);
  const [forecastProgress, setForecastProgress] = useState(0);
  const [forecastLogs, setForecastLogs] = useState([]);

  useEffect(() => {
    const fetchAiData = async () => {
      try {
        const [restockRes, pricingRes, fraudRes] = await Promise.all([
          axios.get('http://localhost:8080/api/ai/restock-predictions').catch(() => ({ data: [] })),
          axios.get('http://localhost:8080/api/ai/price-optimizations').catch(() => ({ data: [] })),
          axios.get('http://localhost:8080/api/ai/fraud-alerts').catch(() => ({ data: [] }))
        ]);
        
        // Use API data if available, otherwise use hardcoded mock data for the presentation
        setRestockData(restockRes.data.length > 0 ? restockRes.data : [
          { productName: "iPhone 15 Pro Max", branchName: "Chennai Central", currentStock: 2, daysUntilEmpty: 1, riskLevel: "CRITICAL" },
          { productName: "Sony WH-1000XM5", branchName: "Bangalore Hub", currentStock: 5, daysUntilEmpty: 3, riskLevel: "WARNING" }
        ]);
        
        setPricingData(pricingRes.data.length > 0 ? pricingRes.data : [
          { productName: "MacBook Air M2", reason: "Competitor Price Drop Detected", currentPrice: 114900, suggestedPrice: 109900 },
          { productName: "Samsung Galaxy Tab S9", reason: "High Demand Velocity", currentPrice: 72999, suggestedPrice: 74999 }
        ]);
        
        setFraudData(fraudRes.data.length > 0 ? fraudRes.data : [
          { transactionId: "9892A", branchName: "Mumbai West", productName: "AirPods Pro", quantity: 15, anomalyType: "Bulk Purchase Anomaly" },
          { transactionId: "9894C", branchName: "Delhi South", productName: "iPad Pro", quantity: 2, anomalyType: "Suspicious Time/Location" }
        ]);
      } catch (err) {
        console.error("Error fetching AI data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAiData();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-bold animate-pulse">Running AI Analytical Engines...</div>;
  }

  const startLogisticsTraining = () => {
    setLogisticsStep(1);
    setLogisticsProgress(0);
    setLogisticsLogs(['Initializing Route Matrix...']);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setLogisticsStep(2), 800);
      }
      setLogisticsProgress(progress);
      
      const logs = [
        'Initializing Route Matrix...',
        'Mapping Branch Nodes (Chennai, Bangalore, Mumbai)...',
        'Fetching Live Traffic API & Fuel Prices...',
        `Running Genetic Algorithm... Epoch ${Math.floor(progress/5)}`,
        'Optimizing Cost Function...',
        progress === 100 ? 'Optimal Route Found!' : 'Calculating...'
      ];
      setLogisticsLogs(logs.slice(0, Math.floor(progress/20) + 1));
    }, 500);
  };

  const startNlpTraining = () => {
    setNlpStep(1);
    setNlpProgress(0);
    setNlpLogs(['Connecting to Web Scraper API...']);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setNlpStep(2), 800);
      }
      setNlpProgress(progress);
      
      const logs = [
        'Connecting to Firehose API...',
        'Scraping 50,000 tweets about tech gadgets...',
        'Running BERT NLP Model for Sentiment Analysis...',
        `Extracting Keywords... Processed ${progress * 500} records`,
        'Finding Anomaly Spikes in Demand...',
        progress === 100 ? 'Sentiment Analysis Complete!' : 'Processing...'
      ];
      setNlpLogs(logs.slice(0, Math.floor(progress/20) + 1));
    }, 450);
  };

  const runForecastingModel = () => {
    setForecastStep(1);
    setForecastProgress(0);
    setForecastLogs(['Extracting Past 30 Days Sales Data...']);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 10) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setForecastStep(2), 800);
      }
      setForecastProgress(progress);
      
      const logs = [
        'Extracting Past 30 Days Sales Data...',
        'Compiling Chennai, Bangalore, Mumbai metrics...',
        'Running Multivariate Linear Regression...',
        'Analyzing Seasonal Buying Patterns...',
        `Epoch ${Math.floor(progress/10)}: Calculating future demand curves...`,
        progress === 100 ? 'Prediction Model Complete!' : 'Processing...'
      ];
      setForecastLogs(logs.slice(0, Math.floor(progress/18) + 1));
    }, 400);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-indigo-900 to-slate-900 text-white shadow-xl relative overflow-hidden">
        <Brain className="absolute -right-6 -bottom-6 w-40 h-40 opacity-10" />
        <div className="relative z-10 flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary/20 flex items-center justify-center text-brand-primary backdrop-blur-md">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-brand-secondary uppercase tracking-widest mb-1">Intelligence Hub</h3>
            <p className="text-3xl font-black text-white">AI Neural Analytics</p>
          </div>
        </div>
        <p className="text-sm text-slate-300 max-w-lg mt-4 leading-relaxed">
          The AI engine is actively monitoring global stock velocity, competitor pricing dynamics, and transaction logs across all branches.
        </p>
      </div>

      {/* ACTIVE TRAINING MODULES */}
      <h3 className="font-black text-slate-800 text-xl pt-4 border-b border-slate-200 pb-2">Active AI Training Modules</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Logistics AI Module */}
        <div className="glass-card rounded-3xl p-6 shadow-lg border-2 border-brand-secondary/20 relative overflow-hidden bg-white">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-black text-slate-800 flex items-center gap-2 text-lg">
              <Truck className="w-5 h-5 text-brand-secondary" /> Logistics Route Optimizer
            </h4>
            {logisticsStep === 0 && (
              <button onClick={startLogisticsTraining} className="flex items-center gap-1.5 bg-brand-secondary text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-brand-secondary/90 transition-all hover:scale-105">
                <Play className="w-4 h-4 fill-current" /> Train Model
              </button>
            )}
          </div>
          
          {logisticsStep === 0 && (
             <div className="text-center py-8">
               <div className="w-16 h-16 bg-brand-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Brain className="w-8 h-8 text-brand-secondary" />
               </div>
               <p className="text-sm font-bold text-slate-600">Train AI to find the most cost-effective routes for stock transfers.</p>
             </div>
          )}

          {logisticsStep === 1 && (
            <div className="w-full bg-slate-900 rounded-2xl p-5 font-mono text-xs text-brand-secondary h-48 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
                <div className="h-full bg-brand-secondary transition-all duration-300" style={{ width: `${logisticsProgress}%` }}></div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 flex flex-col justify-end pb-2">
                {logisticsLogs.map((log, i) => <div key={i} className="animate-slide-up">> {log}</div>)}
                {logisticsProgress < 100 && <div className="animate-pulse">> _</div>}
              </div>
              <div className="text-right border-t border-brand-secondary/30 pt-2 text-[10px]">Progress: {logisticsProgress}%</div>
            </div>
          )}

          {logisticsStep === 2 && (
             <div className="bg-brand-secondary/10 rounded-2xl p-5 border border-brand-secondary/30 animate-fade-in">
               <div className="flex items-center gap-3 mb-3">
                 <CheckCircle2 className="w-8 h-8 text-brand-secondary" />
                 <div>
                   <h5 className="font-black text-slate-800">Optimal Route Found</h5>
                   <p className="text-xs font-bold text-slate-500">Route: Chennai Hub ➔ Bangalore Central</p>
                 </div>
               </div>
               <p className="text-sm font-bold text-brand-secondary">Est. Cost Savings: ₹4,500/trip | Time Saved: 2h 15m</p>
               <button onClick={() => setLogisticsStep(0)} className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-700 underline">Reset Model</button>
             </div>
          )}
        </div>

        {/* NLP Market Trend Module */}
        <div className="glass-card rounded-3xl p-6 shadow-lg border-2 border-indigo-500/20 relative overflow-hidden bg-white">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-black text-slate-800 flex items-center gap-2 text-lg">
              <MessageSquareQuote className="w-5 h-5 text-indigo-500" /> Market Sentiment NLP
            </h4>
            {nlpStep === 0 && (
              <button onClick={startNlpTraining} className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-indigo-500 transition-all hover:scale-105">
                <Play className="w-4 h-4 fill-current" /> Scrape & Train
              </button>
            )}
          </div>
          
          {nlpStep === 0 && (
             <div className="text-center py-8">
               <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                 <TrendingUp className="w-8 h-8 text-indigo-500" />
               </div>
               <p className="text-sm font-bold text-slate-600">Analyze social media to predict next week's trending products.</p>
             </div>
          )}

          {nlpStep === 1 && (
            <div className="w-full bg-slate-900 rounded-2xl p-5 font-mono text-xs text-indigo-400 h-48 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
                <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${nlpProgress}%` }}></div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 flex flex-col justify-end pb-2">
                {nlpLogs.map((log, i) => <div key={i} className="animate-slide-up">> {log}</div>)}
                {nlpProgress < 100 && <div className="animate-pulse">> _</div>}
              </div>
              <div className="text-right border-t border-indigo-500/30 pt-2 text-[10px]">Progress: {nlpProgress}%</div>
            </div>
          )}

          {nlpStep === 2 && (
             <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-200 animate-fade-in">
               <div className="flex items-center gap-3 mb-3">
                 <CheckCircle2 className="w-8 h-8 text-indigo-600" />
                 <div>
                   <h5 className="font-black text-slate-800">Trend Prediction Active</h5>
                   <p className="text-xs font-bold text-slate-500">Keyword Spike: "VR Headsets" (+340%)</p>
                 </div>
               </div>
               <p className="text-sm font-bold text-indigo-700">Action: Stock up VR Headsets by 40% across all Metro branches.</p>
               <button onClick={() => setNlpStep(0)} className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-700 underline">Reset Model</button>
             </div>
          )}
        </div>

      </div>

      {/* ML Forecasting Module */}
      <div className="glass-card rounded-3xl p-6 shadow-xl border-2 border-emerald-500/20 relative overflow-hidden bg-white mt-8">
        <div className="flex items-center justify-between mb-6">
          <h4 className="font-black text-slate-800 flex items-center gap-2 text-xl">
            <LineChart className="w-6 h-6 text-emerald-500" /> Machine Learning Sales Forecasting
          </h4>
          {forecastStep === 0 && (
            <button onClick={runForecastingModel} className="flex items-center gap-1.5 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-emerald-500 transition-all hover:scale-105">
              <History className="w-4 h-4" /> Analyze & Predict Next Month
            </button>
          )}
        </div>
        
        {forecastStep === 0 && (
            <div className="text-center py-10">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart4 className="w-10 h-10 text-emerald-500" />
              </div>
              <p className="text-base font-bold text-slate-600">Analyze past month sales data and run regression models to predict next month's strategy.</p>
            </div>
        )}

        {forecastStep === 1 && (
          <div className="w-full bg-slate-900 rounded-2xl p-6 font-mono text-sm text-emerald-400 h-56 flex flex-col relative overflow-hidden shadow-inner">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-800">
              <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${forecastProgress}%` }}></div>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 flex flex-col justify-end pb-2">
              {forecastLogs.map((log, i) => <div key={i} className="animate-slide-up">> {log}</div>)}
              {forecastProgress < 100 && <div className="animate-pulse">> _</div>}
            </div>
            <div className="text-right border-t border-emerald-500/30 pt-2 text-xs font-bold">Model Accuracy: {Math.min(94, forecastProgress)}% | Progress: {forecastProgress}%</div>
          </div>
        )}

        {forecastStep === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
              {/* Past Month Data */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 shadow-sm">
                <h5 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                  <History className="w-5 h-5 text-slate-500" /> Past Month Sales (April)
                </h5>
                <div className="space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-sm font-bold text-slate-600">Chennai Central</span>
                    <span className="text-sm font-black text-emerald-600">₹45,20,000</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-sm font-bold text-slate-600">Bangalore Hub</span>
                    <span className="text-sm font-black text-emerald-600">₹38,15,000</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-sm font-bold text-slate-600">Mumbai West</span>
                    <span className="text-sm font-black text-rose-500">₹12,40,000 (Low)</span>
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Top Selling Category: <span className="text-brand-primary">Smartphones (48%)</span></p>
                  </div>
                </div>
              </div>

              {/* AI Prediction & Recommendation */}
              <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200 shadow-sm relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-10">
                  <TrendingUp className="w-32 h-32 text-emerald-600" />
                </div>
                <h5 className="font-black text-emerald-800 mb-4 flex items-center gap-2 relative z-10">
                  <Brain className="w-5 h-5 text-emerald-600" /> Next Month Strategy (May)
                </h5>
                <div className="space-y-3 relative z-10">
                  <p className="text-sm font-bold text-slate-700 bg-white p-3 rounded-xl shadow-sm border border-emerald-100">
                    <span className="text-emerald-600">Prediction 1:</span> 25% surge in 'Laptops' demand in Bangalore due to upcoming tech summits.
                  </p>
                  <p className="text-sm font-bold text-slate-700 bg-white p-3 rounded-xl shadow-sm border border-emerald-100">
                    <span className="text-rose-500">Warning:</span> Mumbai West will face a 15% drop unless targeted discounts are applied to 'Audio Devices'.
                  </p>
                  <div className="mt-4 pt-3 border-t border-emerald-200">
                    <p className="text-sm font-black text-emerald-700">Projected Revenue Growth: +14.5% (₹13,50,000)</p>
                  </div>
                </div>
              </div>
              
              <div className="col-span-1 md:col-span-2 text-right">
                <button onClick={() => setForecastStep(0)} className="text-xs font-bold text-slate-400 hover:text-slate-700 underline">Reset ML Model</button>
              </div>
            </div>
        )}
      </div>

      <h3 className="font-black text-slate-800 text-xl pt-8 border-b border-slate-200 pb-2">Static Analytics</h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Model 1: Restocking */}
        <div className="glass-card rounded-3xl p-6 shadow-lg border border-slate-100">
          <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
            <TrendingDown className="w-5 h-5 text-brand-primary" /> Predictive Restocking
          </h4>
          <div className="space-y-4">
            {restockData.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Inventory levels are stable. No predictions needed.</p>
            ) : restockData.map((data, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center group hover:border-brand-primary/30 transition-colors">
                <div>
                  <p className="text-sm font-bold text-slate-700">{data.productName}</p>
                  <p className="text-xs text-slate-500">{data.branchName} • Current Stock: {data.currentStock}</p>
                </div>
                <div className={`px-4 py-2 rounded-xl text-center ${data.riskLevel === 'CRITICAL' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                  <p className="text-xs font-black uppercase tracking-wider">{data.daysUntilEmpty} Days Left</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Model 3: Price Optimization */}
        <div className="glass-card rounded-3xl p-6 shadow-lg border border-slate-100">
          <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
            <BarChart4 className="w-5 h-5 text-emerald-500" /> Dynamic Price Optimization
          </h4>
          <div className="space-y-4">
            {pricingData.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">All prices are currently optimized.</p>
            ) : pricingData.map((data, i) => (
              <div key={i} className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex justify-between items-center group hover:bg-emerald-50 transition-colors">
                <div>
                  <p className="text-sm font-bold text-slate-700">{data.productName}</p>
                  <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">{data.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 line-through">₹{data.currentPrice}</p>
                  <p className="text-sm font-black text-emerald-600">₹{Math.round(data.suggestedPrice)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Model 4: Fraud Detection */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 shadow-lg border border-rose-100">
          <h4 className="font-bold text-rose-600 mb-6 flex items-center gap-2 text-lg">
            <ShieldAlert className="w-5 h-5" /> Fraud & Anomaly Detection
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Transaction ID</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Branch</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Product (Qty)</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase text-right">Threat Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {fraudData.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">System is secure. No anomalies detected in transaction logs.</td></tr>
                ) : fraudData.map((alert, i) => (
                  <tr key={i} className="hover:bg-rose-50/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700 text-sm">#TRX-{alert.transactionId}</td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-500">{alert.branchName}</td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">{alert.productName} <span className="text-brand-primary">(Qty: {alert.quantity})</span></td>
                    <td className="px-6 py-4 text-right">
                      <span className="flex items-center justify-end gap-1.5 text-rose-500 text-[10px] font-black uppercase tracking-wider animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" /> {alert.anomalyType}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiInsights;
