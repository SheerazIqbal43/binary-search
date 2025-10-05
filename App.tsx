import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SearchMode, AnimationSpeed, SearchStep } from './types';
import { ARRAY_PSEUDOCODE, LINKED_LIST_PSEUDOCODE, THEORY_CONTENT } from './constants';

// --- HELPER & LOGIC FUNCTIONS ---

const generateArraySearchSteps = (arr: number[], target: number): SearchStep[] => {
  const steps: SearchStep[] = [];
  let low = 0;
  let high = arr.length - 1;

  steps.push({ low, high, mid: null, log: `Initial state. low=${low}, high=${high}`, codeLine: 2, eliminated: null, found: false });
  steps.push({ low, high, mid: null, log: `Initial state. low=${low}, high=${high}`, codeLine: 3, eliminated: null, found: false });
  
  while (low <= high) {
    steps.push({ low, high, mid: null, log: `Checking condition: ${low} <= ${high}`, codeLine: 4, eliminated: null, found: false });
    const mid = Math.floor((low + high) / 2);
    steps.push({ low, high, mid, log: `Calculated mid = floor((${low} + ${high}) / 2) = ${mid}`, codeLine: 5, eliminated: null, found: false });
    
    steps.push({ low, high, mid, log: `Comparing target (${target}) with array[${mid}] which is ${arr[mid]}`, codeLine: 6, eliminated: null, found: false });
    if (arr[mid] === target) {
      steps.push({ low, high, mid, log: `Target found at index ${mid}!`, codeLine: 7, eliminated: null, found: true });
      return steps;
    } else if (arr[mid] < target) {
      const newLow = mid + 1;
      steps.push({ low, high, mid, log: `Target ${target} > ${arr[mid]}. Eliminating left half.`, codeLine: 8, eliminated: { start: low, end: mid }, found: false });
      low = newLow;
      steps.push({ low, high: high, mid, log: `New search range. low=${low}, high=${high}`, codeLine: 9, eliminated: null, found: false });
    } else {
      const newHigh = mid - 1;
      steps.push({ low, high, mid, log: `Target ${target} < ${arr[mid]}. Eliminating right half.`, codeLine: 10, eliminated: { start: mid, end: high }, found: false });
      high = newHigh;
      steps.push({ low, high: high, mid, log: `New search range. low=${low}, high=${high}`, codeLine: 11, eliminated: null, found: false });
    }
  }

  steps.push({ low, high, mid: null, log: `Target ${target} not found in the array.`, codeLine: 12, eliminated: null, found: false });
  return steps;
};

// Simplified for visualization. In reality, we'd use node refs. Here we use indices.
const generateLinkedListSearchSteps = (arr: number[], target: number): SearchStep[] => {
    const steps: SearchStep[] = [];
    let start = 0;
    let end = arr.length;

    steps.push({ low: start, high: end - 1, mid: null, log: "Initial state.", codeLine: 2, eliminated: null, found: false });

    while (start < end) {
        steps.push({ low: start, high: end - 1, mid: null, log: `New iteration. Search range: nodes ${start} to ${end - 1}.`, codeLine: 4, eliminated: null, found: false });
        
        let slow = start;
        let fast = start;

        steps.push({ low: start, high: end - 1, mid: null, log: `Finding middle node... slow=${slow}, fast=${fast}`, codeLine: 7, traversalPointer: fast, eliminated: null, found: false });
        
        while (fast < end && fast + 1 < end) {
            slow++;
            fast += 2;
            steps.push({ low: start, high: end - 1, mid: null, log: `...traversing. slow=${slow}, fast=${fast}`, codeLine: 8, traversalPointer: fast, eliminated: null, found: false });
        }
        const mid = slow;
        steps.push({ low: start, high: end - 1, mid: mid, log: `Middle node found at index ${mid} (value: ${arr[mid]})`, codeLine: 10, eliminated: null, found: false });
        
        steps.push({ low: start, high: end - 1, mid: mid, log: `Comparing target (${target}) with mid value (${arr[mid]})`, codeLine: 11, eliminated: null, found: false });
        if (arr[mid] === target) {
            steps.push({ low: start, high: end - 1, mid: mid, log: `Target found at node ${mid}!`, codeLine: 12, eliminated: null, found: true });
            return steps;
        } else if (arr[mid] < target) {
            steps.push({ low: start, high: end - 1, mid: mid, log: `${arr[mid]} < ${target}. Search right half.`, codeLine: 13, eliminated: { start: start, end: mid }, found: false });
            start = mid + 1;
            steps.push({ low: start, high: end - 1, mid: mid, log: `New start node is at index ${start}.`, codeLine: 14, eliminated: null, found: false });
        } else {
            steps.push({ low: start, high: end - 1, mid: mid, log: `${arr[mid]} > ${target}. Search left half.`, codeLine: 15, eliminated: { start: mid, end: end - 1 }, found: false });
            end = mid;
            steps.push({ low: start, high: end - 1, mid: mid, log: `New end boundary is before node at index ${end}.`, codeLine: 16, eliminated: null, found: false });
        }
    }

    steps.push({ low: start, high: end-1, mid: null, log: `Target ${target} not found.`, codeLine: 19, eliminated: null, found: false });
    return steps;
};


// --- SVG ICONS ---
const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.06-1.06l-3.103 3.103-1.537-1.537a.75.75 0 00-1.06 1.06l2.067 2.067a.75.75 0 001.06 0l3.633-3.633z" clipRule="evenodd" />
    </svg>
);

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
    </svg>
);

// --- UI COMPONENTS ---
interface ControlsProps {
    mode: SearchMode;
    setMode: (mode: SearchMode) => void;
    arrayInput: string;
    setArrayInput: (input: string) => void;
    targetInput: string;
    setTargetInput: (input: string) => void;
    speed: AnimationSpeed;
    setSpeed: (speed: AnimationSpeed) => void;
    onStart: () => void;
    onReset: () => void;
    onStep: () => void;
    onRandomize: () => void;
    isSearching: boolean;
    isFinished: boolean;
}

const Controls: React.FC<ControlsProps> = ({ mode, setMode, arrayInput, setArrayInput, targetInput, setTargetInput, speed, setSpeed, onStart, onReset, onStep, onRandomize, isSearching, isFinished }) => {
    return (
        <div className="p-4 bg-white/60 rounded-lg shadow-md grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
                <label className="block text-sm font-medium text-gray-700">Search Mode</label>
                <div className="mt-1 flex rounded-md shadow-sm">
                    <button onClick={() => setMode(SearchMode.Array)} className={`flex-1 px-4 py-2 text-sm rounded-l-md ${mode === SearchMode.Array ? 'bg-theme-mid text-white' : 'bg-gray-200 hover:bg-gray-300'}`}>Array</button>
                    <button onClick={() => setMode(SearchMode.LinkedList)} className={`flex-1 px-4 py-2 text-sm rounded-r-md ${mode === SearchMode.LinkedList ? 'bg-theme-mid text-white' : 'bg-gray-200 hover:bg-gray-300'}`}>Linked List</button>
                </div>
            </div>
            <div>
                <label htmlFor="arrayInput" className="block text-sm font-medium text-gray-700">Sorted Array (comma-separated)</label>
                <div className="flex space-x-2">
                    <input type="text" id="arrayInput" value={arrayInput} onChange={e => setArrayInput(e.target.value)} disabled={isSearching} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-theme-mid focus:border-theme-mid sm:text-sm" />
                    <button onClick={onRandomize} disabled={isSearching} className="px-3 py-2 mt-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm">Random</button>
                </div>
            </div>
            <div>
                <label htmlFor="targetInput" className="block text-sm font-medium text-gray-700">Target Value</label>
                <input type="number" id="targetInput" value={targetInput} onChange={e => setTargetInput(e.target.value)} disabled={isSearching} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-theme-mid focus:border-theme-mid sm:text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
                <button onClick={onStart} disabled={isSearching || isFinished} className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400">Start</button>
                <button onClick={onReset} className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Reset</button>
                <button onClick={onStep} disabled={isSearching || isFinished} className="w-full px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-gray-400">Next</button>
                <select value={speed} onChange={e => setSpeed(Number(e.target.value) as AnimationSpeed)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-theme-mid focus:border-theme-mid sm:text-sm">
                    <option value={AnimationSpeed.Slow}>Slow</option>
                    <option value={AnimationSpeed.Medium}>Medium</option>
                    <option value={AnimationSpeed.Fast}>Fast</option>
                </select>
            </div>
        </div>
    );
};

interface ArrayVisualizerProps {
    data: number[];
    step: SearchStep | null;
}
const ArrayVisualizer: React.FC<ArrayVisualizerProps> = ({ data, step }) => {
    const getElementClass = (index: number) => {
        let classes = 'w-14 h-14 md:w-16 md:h-16 flex items-center justify-center text-lg font-bold border-2 border-gray-700 rounded-md transition-all duration-500 relative';
        if (!step) return `${classes} bg-white`;

        if (step.eliminated && index >= step.eliminated.start && index <= step.eliminated.end) {
            return `${classes} bg-theme-eliminated text-gray-500`;
        }

        if (step.found && index === step.mid) {
            return `${classes} bg-green-500 text-white animate-pulse`;
        }

        if (index >= step.low && index <= step.high) {
            classes += ' bg-theme-range';
        } else {
            classes += ' bg-theme-eliminated text-gray-500';
        }

        if (index === step.mid) {
            classes += ' bg-theme-mid text-white ring-4 ring-theme-highlight';
        }
        
        return classes;
    };
    
    return (
        <div className="flex justify-center items-start space-x-2 p-4 min-h-[200px] overflow-x-auto">
            {data.map((val, i) => (
                <div key={i} className="flex flex-col items-center">
                    <div className={getElementClass(i)}>
                        {val}
                         {step?.mid === i && <div className="absolute -top-6 text-sm bg-theme-mid text-white px-2 py-0.5 rounded">mid</div>}
                        <div className="absolute -bottom-6 w-full flex justify-center space-x-1">
                            {step?.low === i && <div className="text-sm bg-blue-500 text-white px-2 py-0.5 rounded">low</div>}
                            {step?.high === i && <div className="text-sm bg-purple-500 text-white px-2 py-0.5 rounded">high</div>}
                        </div>
                    </div>
                    <div className="mt-8 text-sm font-mono text-gray-600">{i}</div>
                </div>
            ))}
        </div>
    );
};

interface LinkedListVisualizerProps {
    data: number[];
    step: SearchStep | null;
}
const LinkedListVisualizer: React.FC<LinkedListVisualizerProps> = ({ data, step }) => {
     const getElementClass = (index: number) => {
        let classes = 'w-14 h-14 md:w-16 md:h-16 flex items-center justify-center text-lg font-bold border-2 border-gray-700 rounded-full transition-all duration-500 relative z-10';
        if (!step) return `${classes} bg-white`;

        if (step.found && index === step.mid) {
            return `${classes} bg-green-500 text-white animate-pulse`;
        }
        
        const inRange = index >= step.low && index <= step.high;

        if (step.eliminated && !inRange) {
             return `${classes} bg-theme-eliminated text-gray-500`;
        }

        if (inRange) {
             classes += ' bg-theme-range';
        } else {
            classes += ' bg-theme-eliminated text-gray-500';
        }

        if (index === step.mid) {
            classes += ' bg-theme-mid text-white ring-4 ring-theme-highlight';
        } else if (index === step.traversalPointer) {
             classes += ' bg-theme-highlight ring-4 ring-yellow-600';
        }

        return classes;
    };

    return (
        <div className="flex justify-center items-center p-4 min-h-[150px] overflow-x-auto">
            {data.map((val, i) => (
                <div key={i} className="flex items-center">
                    <div className="flex flex-col items-center">
                       <div className={getElementClass(i)}>
                           {val}
                           {step?.mid === i && <div className="absolute -top-7 text-sm bg-theme-mid text-white px-2 py-0.5 rounded">mid</div>}
                           {step?.low === i && <div className="absolute -bottom-7 text-sm bg-blue-500 text-white px-2 py-0.5 rounded">start</div>}
                           {step?.high === i && <div className="absolute -bottom-7 text-sm bg-purple-500 text-white px-2 py-0.5 rounded">end</div>}
                       </div>
                    </div>
                    {i < data.length - 1 && (
                        <div className="h-1 w-8 bg-gray-600 relative">
                            <div className="absolute right-0 top-1/2 -mt-2 text-gray-600 text-2xl transform -translate-y-1/2">▶</div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

interface CodeVisualizerProps {
    code: string[];
    currentLine: number | null;
    title: string;
}

const CodeVisualizer: React.FC<CodeVisualizerProps> = ({ code, currentLine, title }) => {
    return (
        <div className="bg-white/60 rounded-lg shadow-md p-4 flex flex-col h-full">
            <h3 className="text-lg font-bold mb-2 text-gray-800 border-b pb-2">{title}</h3>
            <pre className="text-sm font-mono overflow-auto flex-grow">
                <code>
                    {code.map((line, index) => (
                        <div 
                            key={index} 
                            className={`flex items-start transition-colors duration-300 p-1 rounded-md ${
                                (index + 1) === currentLine ? 'bg-theme-highlight/70' : ''
                            }`}
                        >
                            <span className="text-right text-gray-500 w-8 pr-4 select-none">{index + 1}</span>
                            <span>{line}</span>
                        </div>
                    ))}
                </code>
            </pre>
        </div>
    );
};


// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
    const [mode, setMode] = useState<SearchMode>(SearchMode.Array);
    const [arrayInput, setArrayInput] = useState('2, 4, 6, 8, 10, 12, 14, 16');
    const [targetInput, setTargetInput] = useState('10');
    const [parsedArray, setParsedArray] = useState<number[]>([]);

    const [steps, setSteps] = useState<SearchStep[]>([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(-1);
    const [isSearching, setIsSearching] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [speed, setSpeed] = useState<AnimationSpeed>(AnimationSpeed.Medium);
    const [error, setError] = useState<string | null>(null);

    const currentStep = steps[currentStepIndex] ?? null;

    useEffect(() => {
        handleReset();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode]);

    useEffect(() => {
        if (isSearching && currentStepIndex < steps.length - 1) {
            const timer = setTimeout(() => {
                setCurrentStepIndex(prev => prev + 1);
            }, speed);
            return () => clearTimeout(timer);
        } else if (isSearching && currentStepIndex >= steps.length - 1) {
            setIsSearching(false);
            setIsFinished(true);
        }
    }, [isSearching, currentStepIndex, steps.length, speed]);
    
    const parseAndValidateInput = useCallback(() => {
        setError(null);
        if (!arrayInput.trim()) {
            // Allow empty array for reset, but show error on start
            if (isSearching || steps.length > 0) setError("Array input cannot be empty.");
            setParsedArray([]);
            return false;
        }
        if (!targetInput.trim()) {
            setError("Target value cannot be empty.");
            return false;
        }

        const parsed = arrayInput.split(',')
            .map(s => s.trim())
            .filter(s => s !== '')
            .map(Number)
            .filter(n => !isNaN(n));

        const uniqueSorted = [...new Set(parsed)].sort((a, b) => a - b);
        
        setParsedArray(uniqueSorted);
        setArrayInput(uniqueSorted.join(', '));
        return true;
    }, [arrayInput, targetInput, isSearching, steps.length]);

    const handleStart = useCallback(() => {
        if (!parseAndValidateInput() || !arrayInput.trim()) return;
        
        setCurrentStepIndex(0);
        setIsFinished(false);
        const targetVal = Number(targetInput);

        const newSteps = mode === SearchMode.Array 
            ? generateArraySearchSteps(parsedArray, targetVal)
            : generateLinkedListSearchSteps(parsedArray, targetVal);
            
        setSteps(newSteps);
        setIsSearching(true);

    }, [parsedArray, targetInput, mode, parseAndValidateInput, arrayInput]);
    
    const handleReset = useCallback(() => {
        setIsSearching(false);
        setIsFinished(false);
        setCurrentStepIndex(-1);
        setSteps([]);
        setError(null);
        parseAndValidateInput();
    }, [parseAndValidateInput]);
    
    const handleStep = () => {
        // If we're at the end or running automatically, just stop.
        if (isFinished || isSearching) return;

        // Check if we need to initialize the steps for the first time
        if (steps.length === 0 || currentStepIndex === -1) {
            if (!parseAndValidateInput() || !arrayInput.trim()) {
                setError("Please provide a valid array and target before stepping.");
                return;
            }

            const targetVal = Number(targetInput);
            const newSteps = mode === SearchMode.Array
                ? generateArraySearchSteps(parsedArray, targetVal)
                : generateLinkedListSearchSteps(parsedArray, targetVal);
            
            if (newSteps.length === 0) {
                setIsFinished(true);
                return;
            }

            setSteps(newSteps);
            setCurrentStepIndex(0); // Go to the first step

            // If it's a one-step process, finish after this step is shown.
            if (newSteps.length === 1) {
                setIsFinished(true);
            }
        } else {
            // If there are more steps, advance to the next one.
            if (currentStepIndex < steps.length - 1) {
                setCurrentStepIndex(prev => prev + 1);
            } else {
                // We've reached the end of the steps.
                setIsFinished(true);
            }
        }
    };
    
    const handleRandomize = () => {
        const size = Math.floor(Math.random() * 8) + 5; // 5-12 elements
        const randomArray = Array.from({length: size}, () => Math.floor(Math.random() * 100));
        const uniqueSorted = [...new Set(randomArray)].sort((a, b) => a - b);
        setArrayInput(uniqueSorted.join(', '));
        const randomTarget = uniqueSorted[Math.floor(Math.random() * uniqueSorted.length)];
        setTargetInput(String(randomTarget));
        handleReset();
    };
    
    useEffect(() => {
        parseAndValidateInput();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run once on mount to initialize parsedArray

    return (
        <div className="min-h-screen p-4 md:p-8 flex flex-col space-y-4">
            <header className="text-center">
                <h1 className="text-4xl font-bold text-theme-mid">Binary Search Mechanism</h1>
                <p className="text-lg text-gray-600 mt-1">Created By: Sheeraz Iqbal</p>
            </header>

            <main className="flex-grow flex flex-col gap-4">
                <Controls 
                    mode={mode} setMode={setMode}
                    arrayInput={arrayInput} setArrayInput={setArrayInput}
                    targetInput={targetInput} setTargetInput={setTargetInput}
                    speed={speed} setSpeed={setSpeed}
                    onStart={handleStart} onReset={handleReset} onStep={handleStep}
                    onRandomize={handleRandomize}
                    isSearching={isSearching} isFinished={isFinished}
                />

                {error && <div className="text-red-600 bg-red-100 p-3 rounded-md text-center">{error}</div>}

                <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Left Column: Visualizer */}
                    <div className="bg-white/60 rounded-lg shadow-md p-4 flex-grow flex flex-col items-center justify-center relative min-h-[300px]">
                        {mode === SearchMode.Array ? (
                            <ArrayVisualizer data={parsedArray} step={currentStep} />
                        ) : (
                            <LinkedListVisualizer data={parsedArray} step={currentStep} />
                        )}
                        
                        <div className="w-full text-center mt-4 h-12 flex items-center justify-center">
                          {currentStep && (
                              <p className="text-lg text-gray-800 font-mono animate-fadeIn px-4">
                                  {currentStep.log}
                              </p>
                          )}
                        </div>
                         
                         {currentStep?.found && (
                            <div className="absolute top-4 right-4 flex items-center space-x-2 bg-green-100 p-2 rounded-lg animate-fadeIn">
                               <CheckIcon className="w-8 h-8 text-green-600"/>
                               <span className="font-bold text-green-800">Target Found!</span>
                            </div>
                        )}
                        {isFinished && !currentStep?.found && parsedArray.length > 0 && (
                            <div className="absolute top-4 right-4 flex items-center space-x-2 bg-red-100 p-2 rounded-lg animate-fadeIn">
                                <XIcon className="w-8 h-8 text-red-600"/>
                                <span className="font-bold text-red-800">Target Not Found!</span>
                            </div>
                        )}
                    </div>
                    
                    {/* Right Column: Code */}
                    <CodeVisualizer 
                        title={mode === SearchMode.Array ? "Array Pseudocode" : "Linked List Pseudocode"}
                        code={mode === SearchMode.Array ? ARRAY_PSEUDOCODE : LINKED_LIST_PSEUDOCODE}
                        currentLine={currentStep?.codeLine ?? null}
                    />
                </div>

            </main>
        </div>
    );
};

export default App;