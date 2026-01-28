import React, { useState } from 'react';
import { Trash2, Plus, CheckCircle, Circle } from 'lucide-react';
import apiClient from '../../api/apiClient';

const GoalCard = ({ goal, onUpdate, onDelete }) => {
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [showTaskInput, setShowTaskInput] = useState(false);

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this goal?')) {
            try {
                await apiClient.delete(`/goals/${goal.id}`);
                if (onDelete) onDelete(goal.id);
            } catch (error) {
                console.error('Error deleting goal:', error);
            }
        }
    };

    const handleAddTask = async (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;

        try {
            await apiClient.post(`/goals/${goal.id}/tasks`, { title: newTaskTitle });
            setNewTaskTitle('');
            setShowTaskInput(false);
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Error adding task:', error);
        }
    };

    const toggleTask = async (task) => {
        try {
            const newStatus = task.status === 'pending' ? 'done' : 'pending';
            await apiClient.put(`/goals/tasks/${task.id}`, { status: newStatus });
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const completedTasks = goal.tasks?.filter(t => t.status === 'done').length || 0;
    const totalTasks = goal.tasks?.length || 0;
    const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    return (
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">{goal.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{goal.description}</p>
                    {goal.deadline && (
                        <p className="text-xs text-indigo-600 mt-2">
                            Deadline: {new Date(goal.deadline).toLocaleDateString()}
                        </p>
                    )}
                </div>
                <button
                    onClick={handleDelete}
                    className="p-2 rounded-full bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                    <Trash2 size={18} />
                </button>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>

            {/* Tasks List */}
            <div className="space-y-2">
                {goal.tasks && goal.tasks.map((task) => (
                    <div
                        key={task.id}
                        onClick={() => toggleTask(task)}
                        className="flex items-center space-x-3 cursor-pointer group"
                    >
                        {task.status === 'done' ? (
                            <CheckCircle size={18} className="text-green-500" />
                        ) : (
                            <Circle size={18} className="text-gray-300 group-hover:text-indigo-500" />
                        )}
                        <span className={`text-sm ${task.status === 'done' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                            {task.title}
                        </span>
                    </div>
                ))}
            </div>

            {/* Add Task */}
            <div className="mt-4 pt-4 border-t border-gray-100">
                {showTaskInput ? (
                    <form onSubmit={handleAddTask} className="flex space-x-2">
                        <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="New task..."
                            className="flex-1 text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-1"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="px-3 py-1 bg-indigo-600 text-white text-xs rounded-md hover:bg-indigo-700"
                        >
                            Add
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowTaskInput(false)}
                            className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-md hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                    </form>
                ) : (
                    <button
                        onClick={() => setShowTaskInput(true)}
                        className="flex items-center space-x-2 text-sm text-indigo-600 hover:text-indigo-700"
                    >
                        <Plus size={16} />
                        <span>Add Task</span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default GoalCard;
