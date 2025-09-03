import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  CreditCardIcon,
  EyeIcon,
  UserGroupIcon,
  ChartBarIcon,
  PlusIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CalendarIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { userApi, cardsApi } from '../services/api';
import { OnboardingWizard } from '../components/Onboarding/OnboardingWizard';
import { FloatingActionButton } from '../components/UX/FloatingActionButton';
import { QuickTour } from '../components/UX/QuickTour';
import { useOnboarding } from '../hooks/useOnboarding';
import { KeyboardNavigation } from '../components/Accessibility/KeyboardNavigation';

interface DashboardStats {
  cardStats: {
    total_cards: number;
    public_cards: number;
    cards_with_analytics: number;
  };
  viewStats: {
    total_views: number;
    unique_visitors: number;
  };
  recentActivity: Array<{
    title: string;
    slug: string;
    views: number;
    last_view: string;
  }>;
}

export const DashboardPage: React.FC = () => {
  const { 
    showWizard, 
    showQuickTour, 
    completeWizard, 
    completeTour, 
    skipWizard,
    getNextSuggestedAction,
    markStepComplete,
    isStepComplete
  } = useOnboarding();

  const { data: dashboardData, isLoading } = useQuery<DashboardStats>(
    'dashboard-stats',
    userApi.getDashboard
  );

  const { data: recentCards } = useQuery(
    'recent-cards',
    () => cardsApi.getCards({ limit: 3 })
  );

  const nextAction = getNextSuggestedAction();

  // Tour steps for new users
  const tourSteps = [
    {
      target: '[data-tour="stats"]',
      title: 'Your Dashboard',
      content: 'Here you can see an overview of your business cards and their performance.',
      position: 'bottom' as const
    },
    {
      target: '[data-tour="create-card"]',
      title: 'Create Cards',
      content: 'Click here to create new business cards with our beautiful templates.',
      position: 'left' as const
    },
    {
      target: '[data-tour="recent-cards"]',
      title: 'Recent Cards',
      content: 'View and manage your recently created business cards.',
      position: 'top' as const
    },
    {
      target: '[data-tour="fab"]',
      title: 'Quick Actions',
      content: 'Use this floating button for quick access to common actions.',
      position: 'left' as const,
      action: () => {
        // Temporarily expand FAB
        const fab = document.querySelector('[data-tour="fab"]') as HTMLElement;
        if (fab) {
          fab.click();
          setTimeout(() => fab.click(), 2000); // Close after showing
        }
      }
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const stats = dashboardData?.cardStats;
  const viewStats = dashboardData?.viewStats;
  const recentActivity = dashboardData?.recentActivity || [];

  return (
    <>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
          <p className="text-blue-100 text-lg">
            {stats?.total_cards === 0 
              ? "Let's create your first digital business card"
              : `You have ${stats?.total_cards} business card${stats?.total_cards === 1 ? '' : 's'} with ${viewStats?.total_views} total views`
            }
          </p>
          
          {/* Quick Action Suggestion */}
          {nextAction && (
            <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1">{nextAction.title}</h3>
                  <p className="text-sm text-blue-100">{nextAction.description}</p>
                </div>
                <Link
                  to={nextAction.href}
                  className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 font-medium transition-colors"
                  onClick={() => markStepComplete(nextAction.action)}
                >
                  Let's do it
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div data-tour="stats" className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <CreditCardIcon className="w-8 h-8 text-blue-600" />
              <span className="text-sm text-green-600 flex items-center">
                <ArrowUpIcon className="w-4 h-4 mr-1" />
                +0%
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats?.total_cards || 0}</p>
            <p className="text-gray-600">Business Cards</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <EyeIcon className="w-8 h-8 text-green-600" />
              <span className="text-sm text-green-600 flex items-center">
                <ArrowUpIcon className="w-4 h-4 mr-1" />
                +12%
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{viewStats?.total_views || 0}</p>
            <p className="text-gray-600">Total Views</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <UserGroupIcon className="w-8 h-8 text-purple-600" />
              <span className="text-sm text-green-600 flex items-center">
                <ArrowUpIcon className="w-4 h-4 mr-1" />
                +8%
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{viewStats?.unique_visitors || 0}</p>
            <p className="text-gray-600">Unique Visitors</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <ShareIcon className="w-8 h-8 text-orange-600" />
              <span className="text-sm text-green-600 flex items-center">
                <ArrowUpIcon className="w-4 h-4 mr-1" />
                +5%
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats?.public_cards || 0}</p>
            <p className="text-gray-600">Public Cards</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Cards */}
          <div className="lg:col-span-2" data-tour="recent-cards">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Business Cards</h2>
                <Link
                  to="/cards"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All
                </Link>
              </div>

              <KeyboardNavigation enableArrowNavigation className="space-y-4">
                {recentCards?.cards?.length > 0 ? (
                  recentCards.cards.map((card: any) => (
                    <Link
                      key={card.id}
                      to={`/cards/${card.id}/edit`}
                      className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all focus:ring-2 focus:ring-blue-500"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <CreditCardIcon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{card.title}</h3>
                            <p className="text-sm text-gray-600">
                              {card.template_name} • {card.view_count} views
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            Active
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <CreditCardIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No business cards yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Create your first business card to get started
                    </p>
                    <Link
                      to="/cards/new"
                      data-tour="create-card"
                      className="btn-primary inline-flex items-center"
                      onClick={() => markStepComplete('create_card_clicked')}
                    >
                      <PlusIcon className="w-5 h-5 mr-2" />
                      Create Your First Card
                    </Link>
                  </div>
                )}
              </KeyboardNavigation>
            </div>
          </div>

          {/* Activity & Analytics */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                        <p className="text-xs text-gray-500">{activity.views} views</p>
                      </div>
                      <div className="text-xs text-gray-500">
                        {activity.last_view && new Date(activity.last_view).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No recent activity</p>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">This Month</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cards Created</span>
                  <span className="font-semibold">2</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Views</span>
                  <span className="font-semibold text-green-600">+24</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">New Contacts</span>
                  <span className="font-semibold text-blue-600">8</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/cards/new"
                  className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <PlusIcon className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-700">Create New Card</span>
                </Link>
                <Link
                  to="/templates"
                  className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                >
                  <CreditCardIcon className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-purple-700">Browse Templates</span>
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <ChartBarIcon className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-700">View Analytics</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Components */}
      {showWizard && (
        <OnboardingWizard />
      )}

      {showQuickTour && (
        <QuickTour
          isVisible={true}
          onComplete={completeTour}
          steps={tourSteps}
        />
      )}

      {/* Floating Action Button */}
      <div data-tour="fab">
        <FloatingActionButton />
      </div>
    </>
  );
};